import { Item, StockTransaction, InvoiceItem } from '../types';

/**
 * Inventory Service (إدارة حسابات المخازن والتكاليف)
 * Manages item cost adjustments, average costing computations (WAC), 
 * and controls stock level thresholds.
 */
export class InventoryService {
  /**
   * Recalculates the Weighted Average Cost (متوسط التكلفة المرجح WAC) of an item
   * upon purchasing new stock quantity.
   * formula: WACId = (CurrentQty * CurrentCost + NewQty * NewPurchasePrice) / (CurrentQty + NewQty)
   */
  static calculateNewWAC(currentItem: Item, newQuantity: number, inputCostPrice: number): number {
    const currentQty = currentItem.quantity || 0;
    const currentCost = currentItem.costPrice || 0;

    if (currentQty + newQuantity <= 0) {
      return inputCostPrice; // Protect division by zero
    }

    const totalCostValue = (currentQty * currentCost) + (newQuantity * inputCostPrice);
    const totalQty = currentQty + newQuantity;

    return Math.round((totalCostValue / totalQty) * 100) / 100; // Round to 2 decimals
  }

  /**
   * Evaluates aggregate inventory value
   */
  static evaluateInventoryValuation(items: Item[]): { totalCostValue: number, totalRetailValue: number, totalItemsCount: number } {
    return items.reduce((summary, item) => {
      summary.totalCostValue += (item.quantity * item.costPrice);
      summary.totalRetailValue += (item.quantity * item.price);
      summary.totalItemsCount += item.quantity;
      return summary;
    }, { totalCostValue: 0, totalRetailValue: 0, totalItemsCount: 0 });
  }

  /**
   * Analyzes items that are beneath minimum alert status thresholds
   */
  static getLowStockAlerts(items: Item[]): Item[] {
    return items.filter(item => {
      const minLimit = item.minQuantityLimit || 5; // Default safety fallback
      return item.quantity <= minLimit;
    });
  }
}
