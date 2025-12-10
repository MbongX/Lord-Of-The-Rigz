namespace Api.Controllers
{
  using System;
  using System.Linq;
  using System.Security.Cryptography;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.WalletAccounts.Post;
  using Api.Dto.WalletAccounts.Put;
  using Api.Mappers;
  using Microsoft.AspNetCore.Mvc;
  using Microsoft.EntityFrameworkCore;

  [Route("api/wallets")]
  [ApiController]

  public class WalletAccountsController : ControllerBase
  {
    private readonly ApplicationDBContext _context;
    public WalletAccountsController(ApplicationDBContext context)
    {
      _context = context;      
    }

    //Gets
    [HttpGet("all")]
    public async Task<IActionResult> GetAllWalletAccounts()
    {
      //Get All wallet Accounts
      var walletAccountList = await _context.WalletAccounts.ToListAsync();
      var walletsAccountDto = walletAccountList.Select(wa => wa.ToWalletAccountsDto());

      return Ok(walletAccountList);
    }

    //Get by Wallet ID
    [HttpGet("wid={walletId}")]
    public async Task<IActionResult> GetWalletAccountsByID([FromRoute] int walletId)
    {
      //Get Wallets Matching the ID
      var wallets = await _context.WalletAccounts.FindAsync(walletId);

      //Check if any wallets are returned
      if (wallets == null)
      {
        return NotFound($"No WalletAccount with the ID : {walletId} found!");
      }
      else 
      {
        return Ok(wallets.ToWalletAccountsDto());
      }
    }

    //Get By UserID
    [HttpGet("uid={userId}")]
    public async Task<IActionResult> GetWalletAccountByUserID([FromRoute] int userId)
    {
      // Get a list or a detail of walletAccount assigned to a specific userID
      var walletByUserId = await _context.WalletAccounts
        .Where(uid => uid.UserID == userId)
        .ToListAsync();

      if (walletByUserId == null)
      {
        return NotFound($"No Wallet Account for User : {userId}");
      }
      else
      {
        return Ok(walletByUserId);
      }
    }

    // POST ENDPOINTS
    [HttpPost("uid={userId}")]
    public async Task<IActionResult> AssignWalletAccountToUser([FromRoute] int userId, [FromBody] AssignWalletAccountDto assignDto)
    {
      //first check if the param uid == body uid
      if (userId != assignDto.UserID)
      {
        return BadRequest("Malformed Request");
      }

        //first check if the user has a wallet assigned
        bool userIdExists = await _context.WalletAccounts
          .AnyAsync(u => u.UserID == assignDto.UserID); //need to test

      if (userIdExists)
      {
        return Conflict(new { message = "User Already has a wallet assigned" });
      }
      //else

      //What if there is no such user ??

      var assignWalletAccountModel = assignDto.ToAssignWalletAccountDto();
      await _context.WalletAccounts.AddAsync(assignWalletAccountModel);
      await _context.SaveChangesAsync();

      return CreatedAtAction(nameof(GetWalletAccountByUserID),
        new { userId = assignWalletAccountModel.UserID }, 
        assignWalletAccountModel.ToWalletAccountsDto());
    }
    // PUT ENDPOINTS
    [HttpPut("uid={userId}")]
    public async Task<IActionResult> UpdateWallectAccountByUserID([FromRoute] int userId, [FromBody] UpdateWalletAccountDto updateDto)
    {
      //Validate url and body input
      if (userId != updateDto.UserID)
      {
        return BadRequest();
      }
      //else continue
      //query db for such userId with a wallet before making and updates onto their wallets
      var userWalletAccount = await _context.WalletAccounts.FirstOrDefaultAsync(wid => wid.UserID == userId);

      var noConflictsInBody = await _context.WalletAccounts
        .Where(a => a.WalletAccountID == updateDto.WalletAccountID)
        .ToListAsync();

      if (userWalletAccount == null)
      {
        return NotFound($"Wallet update failed. User : {userId}, has no wallet account assigned!");
      }
      //else if found we can continue with updating the user's wallet account
      if (noConflictsInBody == null || noConflictsInBody.ToList().Count == 0)
      { 
      }
      //userWalletAccount.WalletAccountID = updateDto.WalletAccountID;
      userWalletAccount.UserID = updateDto.UserID;
      userWalletAccount.Balance = updateDto.Balance;
      userWalletAccount.TotalDeposits = updateDto.TotalDeposits;
      userWalletAccount.TotalSpent = updateDto.TotalSpent;
      userWalletAccount.LastUpdatedDateTime = DateTime.Now;
      userWalletAccount.Description = updateDto.Description;

      await _context.SaveChangesAsync();

      return Ok(userWalletAccount.ToWalletAccountsDto());
    }
    // DELETE ENDPOINTS -- for testing
   // [HttpDelete("removeById={id}")]
   // public async Task<IActionResult> RemoveCartByUserID([FromRoute] int id)
   // { 
      // This is the endpoint for ewmoving a 
   // }
  }
}