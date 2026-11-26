using System;
using System.Collections.Generic;
using LibriMini.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace LibriMini.Api.Data;

public partial class LibriMiniDbContext : DbContext
{
    public LibriMiniDbContext(DbContextOptions<LibriMiniDbContext> options)
        : base(options)
    {
    }

    public virtual DbSet<AdministratorAccount> AdministratorAccounts { get; set; }

    public virtual DbSet<Book> Books { get; set; }

    public virtual DbSet<Employee> Employees { get; set; }

    public virtual DbSet<EmployeeAccount> EmployeeAccounts { get; set; }

    public virtual DbSet<Reader> Readers { get; set; }

    public virtual DbSet<Registerbook> Registerbooks { get; set; }

    public virtual DbSet<Registercard> Registercards { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<AdministratorAccount>(entity =>
        {
            entity.HasKey(e => e.AdministratorId);

            entity.ToTable("administratorAccount");

            entity.Property(e => e.AdministratorId)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("administratorId");
            entity.Property(e => e.PassWordAdmin)
                .HasMaxLength(255)
                .HasColumnName("passWordAdmin");
        });

        modelBuilder.Entity<Book>(entity =>
        {
            entity.ToTable("book");

            entity.Property(e => e.BookId)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("bookId");
            entity.Property(e => e.Amount).HasColumnName("amount");
            entity.Property(e => e.Author)
                .HasMaxLength(100)
                .HasColumnName("author");
            entity.Property(e => e.Category)
                .HasMaxLength(100)
                .HasColumnName("category");
            entity.Property(e => e.NameB)
                .HasMaxLength(200)
                .HasColumnName("nameB");
            entity.Property(e => e.Price)
                .HasColumnType("decimal(18, 2)")
                .HasColumnName("price");
            entity.Property(e => e.Producer)
                .HasMaxLength(150)
                .HasColumnName("producer");
        });

        modelBuilder.Entity<Employee>(entity =>
        {
            entity.ToTable("employee");

            entity.Property(e => e.EmployeeId)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("employeeId");
            entity.Property(e => e.Address)
                .HasMaxLength(255)
                .HasColumnName("address");
            entity.Property(e => e.BirthdayE).HasColumnName("birthdayE");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("email");
            entity.Property(e => e.FullnameE)
                .HasMaxLength(100)
                .HasColumnName("fullnameE");
            entity.Property(e => e.Gender)
                .HasMaxLength(10)
                .HasColumnName("gender");
            entity.Property(e => e.Phone)
                .HasMaxLength(15)
                .IsUnicode(false)
                .HasColumnName("phone");
        });

        modelBuilder.Entity<EmployeeAccount>(entity =>
        {
            entity.HasKey(e => e.EmployeeId);

            entity.ToTable("employeeAccount");

            entity.Property(e => e.EmployeeId)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("employeeId");
            entity.Property(e => e.PassWordEm)
                .HasMaxLength(255)
                .HasColumnName("passWordEm");
            entity.Property(e => e.StatusAcount)
                .HasMaxLength(30)
                .HasColumnName("statusAcount");

            entity.HasOne(d => d.Employee).WithOne(p => p.EmployeeAccount)
                .HasForeignKey<EmployeeAccount>(d => d.EmployeeId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_employeeAccount_employee");
        });

        modelBuilder.Entity<Reader>(entity =>
        {
            entity.ToTable("reader");

            entity.Property(e => e.ReaderId)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("readerId");
            entity.Property(e => e.Address)
                .HasMaxLength(255)
                .HasColumnName("address");
            entity.Property(e => e.BirthdayR).HasColumnName("birthdayR");
            entity.Property(e => e.Email)
                .HasMaxLength(100)
                .IsUnicode(false)
                .HasColumnName("email");
            entity.Property(e => e.Fullnames)
                .HasMaxLength(100)
                .HasColumnName("fullnames");
            entity.Property(e => e.Gender)
                .HasMaxLength(10)
                .HasColumnName("gender");
            entity.Property(e => e.Phone)
                .HasMaxLength(15)
                .IsUnicode(false)
                .HasColumnName("phone");
        });

        modelBuilder.Entity<Registerbook>(entity =>
        {
            entity.HasKey(e => new { e.ReaderId, e.BookId });

            entity.ToTable("registerbook");

            entity.Property(e => e.ReaderId)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("readerId");
            entity.Property(e => e.BookId)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("bookId");
            entity.Property(e => e.AmountBook).HasColumnName("amountBook");
            entity.Property(e => e.AppointDate).HasColumnName("appointDate");
            entity.Property(e => e.BorrowDate).HasColumnName("borrowDate");
            entity.Property(e => e.GiveBookBack)
                .HasMaxLength(50)
                .HasColumnName("giveBookBack");
            entity.Property(e => e.PayDate).HasColumnName("payDate");
            entity.Property(e => e.PayMoney)
                .HasColumnType("decimal(18, 2)")
                .HasColumnName("payMoney");

            entity.HasOne(d => d.Book).WithMany(p => p.Registerbooks)
                .HasForeignKey(d => d.BookId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_registerbook_book");

            entity.HasOne(d => d.Reader).WithMany(p => p.Registerbooks)
                .HasForeignKey(d => d.ReaderId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_registerbook_reader");
        });

        modelBuilder.Entity<Registercard>(entity =>
        {
            entity.HasKey(e => e.ReaderId);

            entity.ToTable("registercard");

            entity.Property(e => e.ReaderId)
                .HasMaxLength(20)
                .IsUnicode(false)
                .HasColumnName("readerId");
            entity.Property(e => e.PassWord)
                .HasMaxLength(255)
                .HasColumnName("passWord");
            entity.Property(e => e.StatusCard)
                .HasMaxLength(30)
                .HasColumnName("statusCard");

            entity.HasOne(d => d.Reader).WithOne(p => p.Registercard)
                .HasForeignKey<Registercard>(d => d.ReaderId)
                .OnDelete(DeleteBehavior.ClientSetNull)
                .HasConstraintName("FK_registercard_reader");
        });

        OnModelCreatingPartial(modelBuilder);
    }

    partial void OnModelCreatingPartial(ModelBuilder modelBuilder);
}
