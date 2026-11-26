
using System.ComponentModel.DataAnnotations;

namespace LibriMini.Api.DTOs
{
    // DTO trả về thông tin tài khoản quản trị viên
    public class AdministratorAccountDto
    {
        public string AdministratorId { get; set; } = null!;
    }

    // DTO tạo tài khoản quản trị viên
    public class CreateAdministratorAccountDto
    {
        [Required(ErrorMessage = "Mã quản trị viên không được để trống.")]
        public string AdministratorId { get; set; } = null!;

        [Required(ErrorMessage = "Mật khẩu không được để trống.")]
        [MinLength(6, ErrorMessage = "Mật khẩu phải có ít nhất 6 ký tự.")]
        public string PassWordAdmin { get; set; } = null!;
    }

    // DTO cập nhật tài khoản quản trị viên
    public class UpdateAdministratorAccountDto
    {
        [Required(ErrorMessage = "Mật khẩu không được để trống.")]
        [MinLength(6, ErrorMessage = "Mật khẩu phải có ít nhất 6 ký tự.")]
        public string PassWordAdmin { get; set; } = null!;
    }
}
