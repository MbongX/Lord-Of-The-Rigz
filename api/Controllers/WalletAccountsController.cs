namespace Api.Controllers
{
  using System;
  using System.Collections.Generic;
  using System.Linq;
  using System.Threading.Tasks;
  using Api.Data;
  using Api.Dto.Permissions.Post;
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
      var walletByUserId = await _context.WalletAccounts.FindAsync(userId);

      if (walletByUserId == null)
      {
        return NotFound($"No Wallet Account for User : {userId}");
      }
      else
      {
        return Ok(walletByUserId.ToWalletAccountsDto());
      }
    }

    // POST ENDPOINTS
    [HttpPost("assignwallet")]
    public async Task<IActionResult> AssignWalletAccountToUser([FromBody] AssignWalletAccounDto assignWalletDto)
    {
      //first check if the user has a wallet assigned
      bool userIdExists = await _context.WalletAccounts
        .AnyAsync(u => u.UserID == assignWalletDto);
    }
    // PUT ENDPOINTS


    // DELETE ENDPOINTS
  }
}