
using System.ComponentModel.DataAnnotations;

namespace LibriMini.Api.DTOs;

// DTO trả về thông tin tài khoản nhân viên
public class EmployeeAccountDto
{
    public string EmployeeId { get; set; } = string.Empty;
    public string StatusAcount { get; set; } = string.Empty;
}

// DTO nhận dữ liệu khi tạo tài khoản
public class CreateEmployeeAccountDto
{
    [Required(ErrorMessage = "Mã nhân viên không được để trống.")]
    [StringLength(20, ErrorMessage = "Mã nhân viên không được vượt quá 20 ký tự.")]
    public string EmployeeId { get; set; } = string.Empty;

    [Required(ErrorMessage = "Mật khẩu không được để trống.")]
    [StringLength(255, MinimumLength = 6, ErrorMessage = "Mật khẩu phải từ 6 đến 255 ký tự.")]
    public string PassWordEm { get; set; } = string.Empty;

    [Required(ErrorMessage = "Trạng thái tài khoản không được để trống.")]
    [RegularExpression("^(Hoạt động|Khóa)$", ErrorMessage = "Trạng thái chỉ được là Hoạt động hoặc Khóa.")]
    public string StatusAcount { get; set; } = "Hoạt động";
}

// DTO nhận dữ liệu khi cập nhật tài khoản
public class UpdateEmployeeAccountDto
{
    [Required(ErrorMessage = "Trạng thái tài khoản không được để trống.")]
    [RegularExpression("^(Hoạt động|Khóa)$", ErrorMessage = "Trạng thái chỉ được là Hoạt động hoặc Khóa.")]
    public string StatusAcount { get; set; } = string.Empty;

    [StringLength(255, MinimumLength = 6, ErrorMessage = "Mật khẩu mới phải từ 6 đến 255 ký tự.")]
    public string? PassWordEm { get; set; }
}
