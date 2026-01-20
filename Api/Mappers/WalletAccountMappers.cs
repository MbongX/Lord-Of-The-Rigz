namespace Api.Mappers
{
  using api.Dto.WalletAccounts.Get;
  using Api.Dto.WalletAccounts.Post;
  using Api.Dto.WalletAccounts.Put;
  using Api.Models;

  public static class WalletAccountMappers
  {
    // Get Request Mappers
    public static WalletAccountsDto ToWalletAccountDto(this WalletAccounts WalletsAccountsModel)
    {
      return new WalletAccountsDto
      {
        WalletAccountID = WalletsAccountsModel.WalletAccountID,
        UserID = WalletsAccountsModel.UserID,
        Balance = WalletsAccountsModel.Balance,
        TotalDeposits = WalletsAccountsModel.TotalDeposits,
        TotalSpent = WalletsAccountsModel.TotalSpent,
        CreatedDateTime = WalletsAccountsModel.CreatedDateTime,
        LastUpdatedDateTime = WalletsAccountsModel.LastUpdatedDateTime,
        Description = WalletsAccountsModel.Description
      };
    }

    // Post Request Mappers
    public static WalletAccounts FromAssignWalletAccountDto(this AssignWalletAccountDto assignWalletDto)
    {
      return new WalletAccounts
      { 
        UserID = assignWalletDto.UserID,
        Balance = assignWalletDto.Balance,
        TotalDeposits = assignWalletDto.TotalDeposits,
        LastUpdatedDateTime = assignWalletDto.LastUpdatedDateTime,
        Description = assignWalletDto.Description
      };
    }

    // Put Request Mapper
    public static WalletAccounts ToUpdateWalletAccountDto(this UpdateWalletAccountDto updateDto)
    {
      return new WalletAccounts
      {
        //WalletAccountID = updateDto.WalletAccountID,
        UserID = updateDto.UserID,
        Balance = updateDto.Balance,
        TotalDeposits = updateDto.TotalDeposits,
        LastUpdatedDateTime = updateDto.LastUpdatedDateTime,
        Description = updateDto.Description
      };
    }
    //Patch Request Mappper
    //====
    public static WalletTransactionDto ToWalletTransactionDto(this WalletTransaction transaction)
    {
      return new WalletTransactionDto
      {
        TransactionId = transaction.TransactionId,
        WalletAccountId = transaction.WalletAccountId,
        Amount = transaction.Amount,
        TransactionType = transaction.TransactionType,
        TransactionDate = transaction.TransactionDate,
        Reference = transaction.Reference,
        BalanceAfter = transaction.BalanceAfter
      };
    }

  }
}
