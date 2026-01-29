using System;
using System.Collections.Generic;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using Api.Controllers;
using Api.Data;
using Api.Dto.WalletAccounts.Post;
using Api.Dto.WalletAccounts.Put;
using Api.Models;
using FakeItEasy;
using FluentAssertions;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Xunit;

namespace Api.Tests.Controllers
{
    public class WalletAccountsControllerTests : IDisposable
    {
        private readonly ApplicationDBContext _context;
        private readonly WalletAccountsController _controller;

        public WalletAccountsControllerTests()
        {
            var options = new DbContextOptionsBuilder<ApplicationDBContext>()
                .UseInMemoryDatabase(databaseName: Guid.NewGuid().ToString())
                .Options;

            _context = new ApplicationDBContext(options);
            _controller = new WalletAccountsController(_context);
        }

        private void SetupUser(int userId, string role = "User")
        {
            var claims = new List<Claim>
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(ClaimTypes.Role, role)
            };
            var identity = new ClaimsIdentity(claims, "TestAuthType");
            var claimsPrincipal = new ClaimsPrincipal(identity);

            _controller.ControllerContext = new ControllerContext
            {
                HttpContext = new DefaultHttpContext { User = claimsPrincipal }
            };
        }

        public void Dispose()
        {
            _context.Database.EnsureDeleted();
            _context.Dispose();
        }

        [Fact]
        public async Task GetAllWalletAccounts_ReturnsOk_WithWallets()
        {
            // Arrange
            _context.WalletAccounts.Add(new WalletAccounts { WalletAccountID = 1, UserID = 1, Balance = 100 });
            await _context.SaveChangesAsync();
            SetupUser(1, "Admin");

            // Act
            var result = await _controller.GetAllWalletAccounts();

            // Assert
            result.Should().BeOfType<OkObjectResult>();
        }

        [Fact]
        public async Task GetWalletAccountsById_WhenOwner_ReturnsOk()
        {
            // Arrange
            var wallet = new WalletAccounts { WalletAccountID = 1, UserID = 10, Balance = 50 };
            _context.WalletAccounts.Add(wallet);
            await _context.SaveChangesAsync();
            SetupUser(10);

            // Act
            var result = await _controller.GetWalletAccountsById(1);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
        }

        [Fact]
        public async Task GetWalletAccountsById_WhenNotOwnerAndNotAdmin_ReturnsForbid()
        {
            // Arrange
            var wallet = new WalletAccounts { WalletAccountID = 1, UserID = 10, Balance = 50 };
            _context.WalletAccounts.Add(wallet);
            await _context.SaveChangesAsync();
            SetupUser(99); // Different user

            // Act
            var result = await _controller.GetWalletAccountsById(1);

            // Assert
            result.Should().BeOfType<ForbidResult>();
        }

        [Fact]
        public async Task GetWalletAccountsByUserId_WhenWalletDoesNotExist_CreatesNewWallet()
        {
            // Arrange
            int userId = 5;
            SetupUser(userId);

            // Act
            var result = await _controller.GetWalletAccountsByUserId(userId);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            _context.WalletAccounts.Should().Contain(w => w.UserID == userId);
        }

        [Fact]
        public async Task CreditWallet_ValidAmount_UpdatesBalanceAndLogsTransaction()
        {
            // Arrange
            var wallet = new WalletAccounts { WalletAccountID = 1, UserID = 1, Balance = 100 };
            _context.WalletAccounts.Add(wallet);
            await _context.SaveChangesAsync();
            
            var request = new TransactionRequest { Amount = 50, Reference = "Test Credit" };

            // Act
            var result = await _controller.CreditWallet(1, request);

            // Assert
            var okResult = result.Should().BeOfType<OkObjectResult>().Subject;
            wallet.Balance.Should().Be(150);
            _context.WalletTransactions.Should().Contain(t => t.Amount == 50 && t.TransactionType == "Credit");
        }

        [Fact]
        public async Task DebitWallet_InsufficientFunds_ReturnsBadRequest()
        {
            // Arrange
            var wallet = new WalletAccounts { WalletAccountID = 1, UserID = 1, Balance = 20 };
            _context.WalletAccounts.Add(wallet);
            await _context.SaveChangesAsync();
            SetupUser(1);

            var request = new TransactionRequest { Amount = 50 };

            // Act
            var result = await _controller.DebitWallet(1, request);

            // Assert
            result.Should().BeOfType<BadRequestObjectResult>();
        }

        [Fact]
        public async Task DebitWallet_SufficientFunds_UpdatesBalance()
        {
            // Arrange
            var wallet = new WalletAccounts { WalletAccountID = 1, UserID = 1, Balance = 100 };
            _context.WalletAccounts.Add(wallet);
            await _context.SaveChangesAsync();
            SetupUser(1);

            var request = new TransactionRequest { Amount = 40 };

            // Act
            var result = await _controller.DebitWallet(1, request);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            wallet.Balance.Should().Be(60);
        }

        [Fact]
        public async Task UpdateWalletAccount_ExistingWallet_UpdatesStatus()
        {
            // Arrange
            var wallet = new WalletAccounts { WalletAccountID = 1, Status = "Active" };
            _context.WalletAccounts.Add(wallet);
            await _context.SaveChangesAsync();
            
            var updateDto = new UpdateWalletAccountDto { Status = "Suspended" };

            // Act
            var result = await _controller.UpdateWalletAccount(1, updateDto);

            // Assert
            result.Should().BeOfType<OkObjectResult>();
            wallet.Status.Should().Be("Suspended");
        }

        [Fact]
        public async Task DeleteWalletAccount_ExistingWallet_RemovesFromDb()
        {
            // Arrange
            var wallet = new WalletAccounts { WalletAccountID = 1 };
            _context.WalletAccounts.Add(wallet);
            await _context.SaveChangesAsync();

            // Act
            var result = await _controller.DeleteWalletAccount(1);

            // Assert
            result.Should().BeOfType<NoContentResult>();
            _context.WalletAccounts.Should().BeEmpty();
        }
    }
}