using System.Text.RegularExpressions;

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
