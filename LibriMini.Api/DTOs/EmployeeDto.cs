
using System.ComponentModel.DataAnnotations;

namespace LibriMini.Api.DTOs;

// DTO trả về thông tin nhân viên
public class EmployeeDto
{
    public string EmployeeId { get; set; } = string.Empty;
    public string FullnameE { get; set; } = string.Empty;
    public string Gender { get; set; } = string.Empty;
    public DateOnly BirthdayE { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string? Email { get; set; }
}

// DTO nhận dữ liệu khi thêm nhân viên
public class CreateEmployeeDto
{
    [Required(ErrorMessage = "Mã nhân viên không được để trống.")]
    [StringLength(20, ErrorMessage = "Mã nhân viên không được vượt quá 20 ký tự.")]
    public string EmployeeId { get; set; } = string.Empty;

    [Required(ErrorMessage = "Họ tên nhân viên không được để trống.")]
    [StringLength(100, ErrorMessage = "Họ tên không được vượt quá 100 ký tự.")]
    public string FullnameE { get; set; } = string.Empty;

    [Required(ErrorMessage = "Giới tính không được để trống.")]
    [RegularExpression("^(Nam|Nữ|Khác)$", ErrorMessage = "Giới tính chỉ được là Nam, Nữ hoặc Khác.")]
    public string Gender { get; set; } = string.Empty;

    public DateOnly BirthdayE { get; set; }

    [StringLength(255, ErrorMessage = "Địa chỉ không được vượt quá 255 ký tự.")]
    public string? Address { get; set; }

    [StringLength(15, ErrorMessage = "Số điện thoại không được vượt quá 15 ký tự.")]
    public string? Phone { get; set; }

    [EmailAddress(ErrorMessage = "Địa chỉ email không hợp lệ.")]
    [StringLength(100, ErrorMessage = "Email không được vượt quá 100 ký tự.")]
    public string? Email { get; set; }
}

// DTO nhận dữ liệu khi cập nhật nhân viên
public class UpdateEmployeeDto
{
    [Required(ErrorMessage = "Họ tên nhân viên không được để trống.")]
    [StringLength(100, ErrorMessage = "Họ tên không được vượt quá 100 ký tự.")]
    public string FullnameE { get; set; } = string.Empty;

    [Required(ErrorMessage = "Giới tính không được để trống.")]
    [RegularExpression("^(Nam|Nữ|Khác)$", ErrorMessage = "Giới tính chỉ được là Nam, Nữ hoặc Khác.")]
    public string Gender { get; set; } = string.Empty;

    public DateOnly BirthdayE { get; set; }

    [StringLength(255, ErrorMessage = "Địa chỉ không được vượt quá 255 ký tự.")]
    public string? Address { get; set; }

    [StringLength(15, ErrorMessage = "Số điện thoại không được vượt quá 15 ký tự.")]
    public string? Phone { get; set; }

    [EmailAddress(ErrorMessage = "Địa chỉ email không hợp lệ.")]
    [StringLength(100, ErrorMessage = "Email không được vượt quá 100 ký tự.")]
    public string? Email { get; set; }
}
