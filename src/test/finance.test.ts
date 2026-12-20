import { describe, expect, it } from "vitest";

import { balance, budgetStatus, formatRupiah, parseAmount, percentOf, shiftMonth } from "@/lib/finance";

describe("saldo", () => {
  it("adalah pemasukan dikurangi pengeluaran", () => {
    expect(balance(7_350_000, 4_470_000)).toBe(2_880_000);
    expect(balance(1_000_000, 1_500_000)).toBe(-500_000);
  });
});

describe("status anggaran", () => {
  it("aman di bawah 80% dari batas", () => {
    expect(budgetStatus(790_000, 1_000_000)).toBe("aman");
  });
  it("waspada dari 80% sampai tepat di batas", () => {
    expect(budgetStatus(800_000, 1_000_000)).toBe("waspada");
    expect(budgetStatus(1_000_000, 1_000_000)).toBe("waspada");
  });
  it("lewat saat pengeluaran melebihi batas", () => {
    expect(budgetStatus(1_000_001, 1_000_000)).toBe("lewat");
  });
});

describe("kemajuan target", () => {
  it("dibatasi antara 0 dan 100", () => {
    expect(percentOf(6_500_000, 15_000_000)).toBe(43);
    expect(percentOf(20, 10)).toBe(100);
    expect(percentOf(5, 0)).toBe(0);
  });
});

describe("format", () => {
  it("menulis Rupiah dengan pemisah ribuan", () => {
    expect(formatRupiah(1500000)).toBe("Rp 1.500.000");
    expect(formatRupiah(-25000)).toBe("-Rp 25.000");
  });
  it("membaca nominal yang diketik", () => {
    expect(parseAmount("1.500.000")).toBe(1500000);
    expect(parseAmount("")).toBe(0);
  });
  it("menggeser bulan melewati pergantian tahun", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
  });
});
