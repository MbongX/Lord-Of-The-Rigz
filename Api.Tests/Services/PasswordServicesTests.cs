namespace Api.Tests.Services
{
    using Api.Services;
    using Xunit;
    using FluentAssertions;

    public class PasswordServicesTests
    {
        private readonly PasswordServices _passwordServices;

        public PasswordServicesTests()
        {
            _passwordServices = new PasswordServices();
        }

        [Fact]
        public void HashPassword_ShouldReturnHashedString()
        {
            // Arrange
            var password = "SafePassword123!";

            // Act
            var result = _passwordServices.HashPassword(password);

            // Assert
            result.Should().NotBeNullOrWhiteSpace();
            result.Should().NotBe(password);
            result.Should().StartWith("$2a$") // Default BCrypt prefix for work factor 13
                  .Or().StartWith("$2b$")
                  .Or().StartWith("$2y$");
        }

        [Fact]
        public void HashPassword_ShouldGenerateUniqueHashesForSamePassword()
        {
            // Arrange
            var password = "SamePassword";

            // Act
            var hash1 = _passwordServices.HashPassword(password);
            var hash2 = _passwordServices.HashPassword(password);

            // Assert
            hash1.Should().NotBe(hash2);
        }

        [Theory]
        [InlineData("ValidPass123")]
        [InlineData("!@#$%^&*()")]
        [InlineData(" ")]
        public void VerifyPassword_ShouldReturnTrue_WhenPasswordMatchesHash(string password)
        {
            // Arrange
            var hash = _passwordServices.HashPassword(password);

            // Act
            var result = _passwordServices.verifyPassword(password, hash);

            // Assert
            result.Should().BeTrue();
        }

        [Fact]
        public void VerifyPassword_ShouldReturnFalse_WhenPasswordDoesNotMatchHash()
        {
            // Arrange
            var password = "CorrectPassword";
            var wrongPassword = "WrongPassword";
            var hash = _passwordServices.HashPassword(password);

            // Act
            var result = _passwordServices.verifyPassword(wrongPassword, hash);

            // Assert
            result.Should().BeFalse();
        }

        [Fact]
        public void VerifyPassword_ShouldReturnFalse_WhenHashIsInvalid()
        {
            // Arrange
            var password = "AnyPassword";
            var invalidHash = "not-a-bcrypt-hash";

            // Act & Assert
            // BCrypt.Verify usually throws an exception or returns false for malformed hashes 
            // depending on the library version/configuration.
            Action act = () => _passwordServices.verifyPassword(password, invalidHash);
            act.Should().Throw<BCrypt.Net.SaltParseException>();
        }
    }
}