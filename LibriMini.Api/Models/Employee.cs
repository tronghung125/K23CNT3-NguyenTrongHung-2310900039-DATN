using System;
using System.Collections.Generic;

namespace LibriMini.Api.Models;

public partial class Employee
{
    public string EmployeeId { get; set; } = null!;

    public string FullnameE { get; set; } = null!;

    public string Gender { get; set; } = null!;

    public DateOnly BirthdayE { get; set; }

    public string? Address { get; set; }

    public string? Phone { get; set; }

    public string? Email { get; set; }

    public virtual EmployeeAccount? EmployeeAccount { get; set; }
}
