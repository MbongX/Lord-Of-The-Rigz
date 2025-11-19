using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Api.Migrations
{
    /// <inheritdoc />
    public partial class walletAccountsOnetoOne_update : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "WalletAccounts",
                columns: table => new
                {
                    WalletAccountID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserID = table.Column<int>(type: "int", nullable: false),
                    Balance = table.Column<decimal>(type: "decimal(20,2)", nullable: false),
                    TotalDeposits = table.Column<decimal>(type: "decimal(20,2)", nullable: false),
                    TotalSpent = table.Column<decimal>(type: "decimal(20,2)", nullable: false),
                    CreatedDateTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    LastUpdatedDateTime = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_WalletAccounts", x => x.WalletAccountID);
                    table.ForeignKey(
                        name: "FK_WalletAccounts_Users_UserID",
                        column: x => x.UserID,
                        principalTable: "Users",
                        principalColumn: "UserID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_ShoppingCarts_WalletAccountID",
                table: "ShoppingCarts",
                column: "WalletAccountID");

            migrationBuilder.CreateIndex(
                name: "IX_WalletAccounts_UserID",
                table: "WalletAccounts",
                column: "UserID");

            migrationBuilder.AddForeignKey(
                name: "FK_ShoppingCarts_WalletAccounts_WalletAccountID",
                table: "ShoppingCarts",
                column: "WalletAccountID",
                principalTable: "WalletAccounts",
                principalColumn: "WalletAccountID",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ShoppingCarts_WalletAccounts_WalletAccountID",
                table: "ShoppingCarts");

            migrationBuilder.DropTable(
                name: "WalletAccounts");

            migrationBuilder.DropIndex(
                name: "IX_ShoppingCarts_WalletAccountID",
                table: "ShoppingCarts");
        }
    }
}
