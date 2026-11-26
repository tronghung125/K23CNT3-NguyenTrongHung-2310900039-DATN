
using System.ComponentModel.DataAnnotations;

namespace LibriMini.Api.DTOs
{
    public class LoginDto
    {
        [Required(ErrorMessage = "Loại tài khoản không được để trống.")]
        [RegularExpression(
            "^(Admin|Employee)$",
            ErrorMessage = "Loại tài khoản chỉ được là Admin hoặc Employee."
        )]
        public string AccountType { get; set; } = null!;

        [Required(ErrorMessage = "Mã tài khoản không được để trống.")]
        public string AccountId { get; set; } = null!;

        [Required(ErrorMessage = "Mật khẩu không được để trống.")]
        public string Password { get; set; } = null!;
    }

    public class LoginResponseDto
    {
        public string AccountId { get; set; } = null!;

        public string AccountType { get; set; } = null!;

        public string Token { get; set; } = null!;

        public DateTime ExpiresAt { get; set; }
    }
}
