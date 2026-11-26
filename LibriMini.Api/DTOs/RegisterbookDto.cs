using System.ComponentModel.DataAnnotations;

namespace LibriMini.Api.DTOs
{
    // DTO trả về thông tin mượn sách
    public class RegisterbookDto
    {
        public string ReaderId { get; set; } = null!;

        public string BookId { get; set; } = null!;

        public int AmountBook { get; set; }

        public DateOnly BorrowDate { get; set; }

        public DateOnly AppointDate { get; set; }

        public DateOnly? PayDate { get; set; }

        public string? GiveBookBack { get; set; }

        public decimal PayMoney { get; set; }
    }

    // DTO tạo phiếu mượn sách
    public class CreateRegisterbookDto
    {
        [Required(ErrorMessage = "Mã độc giả không được để trống.")]
        public string ReaderId { get; set; } = null!;

        [Required(ErrorMessage = "Mã sách không được để trống.")]
        public string BookId { get; set; } = null!;

        [Range(1, int.MaxValue, ErrorMessage = "Số lượng mượn phải lớn hơn 0.")]
        public int AmountBook { get; set; }

        [Required(ErrorMessage = "Ngày mượn không được để trống.")]
        public DateOnly BorrowDate { get; set; }

        [Required(ErrorMessage = "Ngày hẹn trả không được để trống.")]
        public DateOnly AppointDate { get; set; }
    }

    // DTO cập nhật phiếu mượn sách
    public class UpdateRegisterbookDto
    {
        [Range(1, int.MaxValue, ErrorMessage = "Số lượng mượn phải lớn hơn 0.")]
        public int AmountBook { get; set; }

        [Required(ErrorMessage = "Ngày mượn không được để trống.")]
        public DateOnly BorrowDate { get; set; }

        [Required(ErrorMessage = "Ngày hẹn trả không được để trống.")]
        public DateOnly AppointDate { get; set; }

        public DateOnly? PayDate { get; set; }

        public string? GiveBookBack { get; set; }

        [Range(0, double.MaxValue, ErrorMessage = "Tiền phạt không được âm.")]
        public decimal PayMoney { get; set; }
    }
}