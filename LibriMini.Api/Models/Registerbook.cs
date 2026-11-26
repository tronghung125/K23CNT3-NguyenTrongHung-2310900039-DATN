using System;
using System.Collections.Generic;

namespace LibriMini.Api.Models;

public partial class Registerbook
{
    public string ReaderId { get; set; } = null!;

    public string BookId { get; set; } = null!;

    public int AmountBook { get; set; }

    public DateOnly BorrowDate { get; set; }

    public DateOnly AppointDate { get; set; }

    public DateOnly? PayDate { get; set; }

    public string? GiveBookBack { get; set; }

    public decimal PayMoney { get; set; }

    public virtual Book Book { get; set; } = null!;

    public virtual Reader Reader { get; set; } = null!;
}
