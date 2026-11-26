using System;
using System.Collections.Generic;

namespace LibriMini.Api.Models;

public partial class EmployeeAccount
{
    public string EmployeeId { get; set; } = null!;

    public string PassWordEm { get; set; } = null!;

    public string StatusAcount { get; set; } = null!;

    public virtual Employee Employee { get; set; } = null!;
}
