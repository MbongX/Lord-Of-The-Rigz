using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Api.Models;

namespace api.Dto.WalletAccounts.Get
{
    public class WalletAccountsDto
    {
        public int WalletAccountID { get; set; }

        public int UserID { get; set; } // FK -> Users table

        public decimal Balance { get; set; }


        public decimal TotalDeposits { get; set; }

        public decimal TotalSpent { get; set; }
        public DateTime CreatedDateTime { get; set; } = DateTime.Now;
        public DateTime LastUpdatedDateTime { get; set; }

        public string Description { get; set; } = string.Empty;
        // Navigation property to Users
        public required Users User { get; set; }
    }
}
