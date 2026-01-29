using System.Security.Claims;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Api.Services.WHub
{
  [Authorize] // ensure JWT auth is configured for SignalR
  public class WalletHub : Hub
  {
    public override async Task OnConnectedAsync()
    {
      // Try to derive user id from claims (sub or NameIdentifier)
      var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                   ?? Context.User?.FindFirst("sub")?.Value;

      if (!string.IsNullOrEmpty(userId))
      {
        await Groups.AddToGroupAsync(Context.ConnectionId, $"user-{userId}");
      }

      await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
      var userId = Context.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value
                   ?? Context.User?.FindFirst("sub")?.Value;

      if (!string.IsNullOrEmpty(userId))
      {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user-{userId}");
      }

      await base.OnDisconnectedAsync(exception);
    }

    // Optional: server-invokable method to request current balance for a wallet
   /* public async Task RequestWalletBalance(int walletId)
    {
      // This method can be implemented to call a service and return the balance to the caller.
      // Keep it minimal here; implement if you want client to request balance on demand.
      await Clients.Caller.SendAsync("WalletBalanceRequested", new { walletId });
    }*/
  }
}



/*using System.Text.RegularExpressions;

namespace Api.Services.Hub
{
  public class WalletHub
  {
    /// <summary>
    /// Simple SignalR hub. Clients connect and join a group named "user-{userId}" so server can
    /// broadcast wallet updates only to that user's connected clients.
    /// </summary>
    public class WalletHub : Hub
    {
      public override async Task OnConnectedAsync()
      {
        // Client should call JoinUserGroup after connecting, with their userId
        await base.OnConnectedAsync();
      }

      /// <summary>
      /// Add the current connection to a user-specific group.
      /// This should be called by the client with their userId after authenticating.
      /// </summary>
      public Task JoinUserGroup(int userId)
      {
        return Groups.AddToGroupAsync(Context.ConnectionId, $"user-{userId}");
      }

      public Task LeaveUserGroup(int userId)
      {
        return Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user-{userId}");
      }
    }
  }
}

 
 */