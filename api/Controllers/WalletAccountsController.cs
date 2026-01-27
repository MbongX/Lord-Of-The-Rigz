namespace Api.Controllers
{
  using System;
  using System.Linq;
  using System.Threading.Tasks;
  using System.Security.Claims;
  using Api.Data;
  using Api.Dto.WalletAccounts.Post;
  using Api.Dto.WalletAccounts.Put;
  using Api.Mappers;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;
  using Microsoft.AspNetCore.Authorization;

  [Route("api/wallets")]
  [ApiController]
  //[Authorize] // Require authentication for all wallet operations
  public class WalletAccountsController : ControllerBase
  {
    private readonly ApplicationDBContext _context;

    public WalletAccountsController(ApplicationDBContext context)
    {
      _context = context;
    }

    private int GetCurrentUserId()
    {
      var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                     ?? User.FindFirst("userId")?.Value;
      return int.TryParse(userIdClaim, out var userId) ? userId : 0;
    }

    private bool IsAdmin()
    {
      return User.IsInRole("Admin");
    }

    // GET: api/wallets
    [HttpGet]
    //[Authorize(Roles = "Admin")] // Only admins can see all wallets
    public async Task<IActionResult> GetAllWalletAccounts()
    {
      try
      {
        var walletAccountList = await _context.WalletAccounts
            .Include(wa => wa.User)
            .ToListAsync();

        var walletsAccountDto = walletAccountList.Select(wa => wa.ToWalletAccountDto());
        return Ok(walletsAccountDto);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Error retrieving wallets", error = ex.Message });
      }
    }

    // GET: api/wallets/{id}
    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetWalletAccountsById([FromRoute] int id)
    {
      try
      {
        var wallet = await _context.WalletAccounts
            .Include(wa => wa.User)
            .FirstOrDefaultAsync(wa => wa.WalletAccountID == id);

        if (wallet == null)
          return NotFound(new { message = "Wallet not found" });

        // Users can only access their own wallet, admins can access any
        if (!IsAdmin() && wallet.UserID != GetCurrentUserId())
          return Forbid();

        return Ok(wallet.ToWalletAccountDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Error retrieving wallet", error = ex.Message });
      }
    }

    // GET: api/wallets/user/{userId}
    [HttpGet("user/{userId:int}")]
    public async Task<IActionResult> GetWalletAccountsByUserId([FromRoute] int userId)
    {
      try
      {
        // Users can only access their own wallet, admins can access any
        if (!IsAdmin() && userId != GetCurrentUserId())
          return Forbid();

        var wallet = await _context.WalletAccounts
            .Include(wa => wa.User)
            .FirstOrDefaultAsync(wa => wa.UserID == userId);

        if (wallet == null)
        {
          // Create wallet if doesn't exist for this user
          var newWallet = new Api.Models.WalletAccounts
          {
            UserID = userId,
            Balance = 0,
            Status = "Active",
            CreatedDateTime = DateTime.UtcNow
          };

          _context.WalletAccounts.Add(newWallet);
          await _context.SaveChangesAsync();

          return Ok(newWallet.ToWalletAccountDto());
        }

        return Ok(wallet.ToWalletAccountDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Error retrieving wallet", error = ex.Message });
      }
    }

    // GET: api/wallets/{walletId}/transactions
    [HttpGet("{walletId:int}/transactions")]
    public async Task<IActionResult> GetWalletTransactions([FromRoute] int walletId)
    {
      try
      {
        var wallet = await _context.WalletAccounts.FindAsync(walletId);
        if (wallet == null)
          return NotFound(new { message = "Wallet not found" });

        // Users can only access their own transactions
        if (!IsAdmin() && wallet.UserID != GetCurrentUserId())
          return Forbid();

        var transactions = await _context.WalletTransactions
            .Where(wt => wt.WalletAccountId == walletId)
            .OrderByDescending(wt => wt.TransactionDate)
            .ToListAsync();

        var transactionDtos = transactions.Select(t => t.ToWalletTransactionDto());
        return Ok(transactionDtos);
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Error retrieving transactions", error = ex.Message });
      }
    }

    // POST: api/wallets
    [HttpPost]
    [Authorize(Roles = "Admin")] // Only admins can create wallets manually
    public async Task<IActionResult> CreateWalletAccount([FromBody] AssignWalletAccountDto walletAccountDto)
    {
      try
      {
        if (!ModelState.IsValid)
          return BadRequest(ModelState);

        // Check if wallet already exists for user
        var existingWallet = await _context.WalletAccounts
            .FirstOrDefaultAsync(wa => wa.UserID == walletAccountDto.UserId);

        if (existingWallet != null)
          return BadRequest(new { message = "Wallet already exists for this user" });

        var walletAccountModel = walletAccountDto.FromAssignWalletAccountDto();
        walletAccountModel.CreatedDateTime = DateTime.UtcNow;
        walletAccountModel.Status = "Active";

        await _context.WalletAccounts.AddAsync(walletAccountModel);
        await _context.SaveChangesAsync();

        return CreatedAtAction(
            nameof(GetWalletAccountsById),
            new { id = walletAccountModel.WalletAccountID },
            walletAccountModel.ToWalletAccountDto()
        );
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Error creating wallet", error = ex.Message });
      }
    }

    // POST: api/wallets/{walletId}/credit
    [HttpPost("{walletId:int}/credit")]
    [AllowAnonymous]
    public async Task<IActionResult> CreditWallet([FromRoute] int walletId, [FromBody] TransactionRequest request)
    {
      try
      {
        if (request.Amount <= 0)
          return BadRequest(new { message = "Amount must be greater than zero" });

        var wallet = await _context.WalletAccounts.FindAsync(walletId);
        if (wallet == null)
          return NotFound(new { message = "Wallet not found" });

        // Users can credit their own wallet, admins can credit any
        //if (!IsAdmin() && wallet.UserID != GetCurrentUserId()) -> to enable later
        //  return Forbid();

        wallet.Balance += request.Amount;
        wallet.LastUpdatedDateTime = DateTime.UtcNow;

        var transaction = new Api.Models.WalletTransaction
        {
          WalletAccountId = walletId,
          Amount = request.Amount,
          TransactionType = "Credit",
          TransactionDate = DateTime.UtcNow,
          Reference = request.Reference ?? $"Credit: R{request.Amount:F2}",
          BalanceAfter = wallet.Balance
        };

        _context.WalletTransactions.Add(transaction);
        await _context.SaveChangesAsync();

        return Ok(wallet.ToWalletAccountDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Credit operation failed", error = ex.Message });
      }
    }

    // POST: api/wallets/{walletId}/debit
    [HttpPost("{walletId:int}/debit")]
    public async Task<IActionResult> DebitWallet([FromRoute] int walletId, [FromBody] TransactionRequest request)
    {
      try
      {
        if (request.Amount <= 0)
          return BadRequest(new { message = "Amount must be greater than zero" });

        var wallet = await _context.WalletAccounts.FindAsync(walletId);
        if (wallet == null)
          return NotFound(new { message = "Wallet not found" });

        // Users can debit their own wallet, admins can debit any
        if (!IsAdmin() && wallet.UserID != GetCurrentUserId())
          return Forbid();

        if (wallet.Balance < request.Amount)
          return BadRequest(new { message = "Insufficient wallet balance" });

        wallet.Balance -= request.Amount;
        wallet.LastUpdatedDateTime = DateTime.UtcNow;

        var transaction = new Api.Models.WalletTransaction
        {
          WalletAccountId = walletId,
          Amount = request.Amount,
          TransactionType = "Debit",
          TransactionDate = DateTime.UtcNow,
          Reference = request.Reference ?? $"Debit: R{request.Amount:F2}",
          BalanceAfter = wallet.Balance
        };

        _context.WalletTransactions.Add(transaction);
        await _context.SaveChangesAsync();

        return Ok(wallet.ToWalletAccountDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Debit operation failed", error = ex.Message });
      }
    }

    // PUT: api/wallets/{id}
    [HttpPut("{id:int}")]
    [Authorize(Roles = "Admin")] // Only admins can update wallet status
    public async Task<IActionResult> UpdateWalletAccount([FromRoute] int id, [FromBody] UpdateWalletAccountDto updateDto)
    {
      try
      {
        if (!ModelState.IsValid)
          return BadRequest(ModelState);

        var wallet = await _context.WalletAccounts.FirstOrDefaultAsync(wa => wa.WalletAccountID == id);
        if (wallet == null)
          return NotFound(new { message = "Wallet not found" });

        wallet.Status = updateDto.Status ?? wallet.Status;
        wallet.LastUpdatedDateTime = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok(wallet.ToWalletAccountDto());
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Update failed", error = ex.Message });
      }
    }

    // DELETE: api/wallets/{id}
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Admin")] // Only admins can delete wallets
    public async Task<IActionResult> DeleteWalletAccount([FromRoute] int id)
    {
      try
      {
        var wallet = await _context.WalletAccounts.FindAsync(id);
        if (wallet == null)
          return NotFound(new { message = "Wallet not found" });

        _context.WalletAccounts.Remove(wallet);
        await _context.SaveChangesAsync();

        return NoContent();
      }
      catch (Exception ex)
      {
        return StatusCode(500, new { message = "Delete failed", error = ex.Message });
      }
    }
  }

  // Transaction Request DTO
  public class TransactionRequest
  {
    public decimal Amount { get; set; }
    public string? Reference { get; set; }
  }
}
