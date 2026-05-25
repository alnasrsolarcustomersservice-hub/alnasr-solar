import { Account, JournalEntry, JournalLine, Voucher, Invoice } from '../types';

/**
 * Ledger Service (خدمات الحسابات والقيود)
 * Manages double-entry compliance rules, generates automatic balanced journal entries
 * from business transactions (Invoices, Receipts).
 */
export class LedgerService {
  /**
   * Generates a balanced double-entry Journal Entry from a cash/check Voucher
   */
  static generateVoucherJournal(voucher: Voucher, cashAccountCode: string, targetAccountCode: string): JournalEntry {
    const entryId = Math.random().toString(36).substring(2, 9);
    const entryDate = voucher.date;
    const notes = `سند ${voucher.type === 'RCP' ? 'قبض' : 'صرف'} رقم ${voucher.number}: ${voucher.note}`;

    const lines: JournalLine[] = [];

    // Receipt (RCP) inside double entry: Debit Cash, Credit target Account
    if (voucher.type === 'RCP') {
      // Debit Cash
      lines.push({
        id: Math.random().toString(36).substring(2, 5),
        accountId: voucher.cashAccountId,
        debit: voucher.amount,
        credit: 0,
        description: notes
      });
      // Credit opposing account
      lines.push({
        id: Math.random().toString(36).substring(2, 5),
        accountId: voucher.accountId,
        debit: 0,
        credit: voucher.amount,
        description: notes
      });
    } else {
      // Payment (PAY): Debit target Account, Credit Cash
      // Debit target account
      lines.push({
        id: Math.random().toString(36).substring(2, 5),
        accountId: voucher.accountId,
        debit: voucher.amount,
        credit: 0,
        description: notes
      });
      // Credit Cash
      lines.push({
        id: Math.random().toString(36).substring(2, 5),
        accountId: voucher.cashAccountId,
        debit: 0,
        credit: voucher.amount,
        description: notes
      });
    }

    return {
      id: entryId,
      number: `JV-${Math.floor(Math.random() * 90000) + 10000}`,
      date: entryDate,
      notes: notes,
      currencyId: voucher.currencyId,
      exchangeRate: voucher.exchangeRate,
      lines: lines,
      isPosted: true,
      sourceType: 'voucher',
      sourceId: voucher.id
    };
  }

  /**
   * Generates automatic Ledger Entries for Invoices (Sales / Purchases)
   * under WAC (Weighted Average Costing) inventory integrations.
   */
  static generateInvoiceJournal(invoice: Invoice, config: {
    salesRevenueAccount: string,   // حساب إيرادات المبيعات
    inventoryAccount: string,      // حساب المخزون للأصول
    costOfGoodsSoldAccount: string, // حساب تكلفة البضاعة المباعة
    taxAccount: string,            // حساب أمانات الضرائب
  }): JournalEntry {
    const entryId = Math.random().toString(36).substring(2, 9);
    const notes = `أثر مالي تلقائي - فاتورة ${invoice.type} رقم ${invoice.number}`;
    const lines: JournalLine[] = [];

    // Simple placeholder structure to represent real GL posting simulation
    // Will be fully wired in Phase 3.
    return {
      id: entryId,
      number: `JV-INV-${invoice.number}`,
      date: invoice.date,
      notes: notes,
      currencyId: invoice.currencyId,
      exchangeRate: invoice.exchangeRate,
      lines: lines,
      isPosted: true,
      sourceType: 'invoice',
      sourceId: invoice.id
    };
  }

  /**
   * Calculates a summary of accounts to generate dynamic financial statement documents
   */
  static calculateTrialBalance(accounts: Account[]) {
    // Computes and aggregates debit/credit totals per account level
    return accounts.map(acc => ({
      id: acc.id,
      code: acc.code,
      name: acc.name,
      level: acc.level,
      isGroup: acc.isGroup,
      debitBalance: acc.type === 'debit' ? (acc.balance > 0 ? acc.balance : 0) : 0,
      creditBalance: acc.type === 'credit' ? (acc.balance > 0 ? acc.balance : 0) : 0
    }));
  }
}
