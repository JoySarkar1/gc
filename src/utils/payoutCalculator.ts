export const brandCharges: { [key: string]: number } = {
  "Ajio": 0.25,
  "Amazon Pay": 0.08,
  "Amazon Shopping": 0.10,
  "Apollo Pharmacy": 0.35,
  "BPCL": 0.25,
  "Flipkart": 0.12,
  "HP Petro Paycode": 0.25,
  "JioMart": 0.18,
  "Myntra": 0.25,
  "Nykaa": 0.30,
};

/**
 * Calculates the payout amount for a submission.
 * Logic: (Value - Brand Charge) - (Extra ₹5 if result < ₹100)
 */
export const calculatePayoutAmount = (brand: string, giftCardValue: number, skipExtraCharge = false): number => {
  const value = Number(giftCardValue);
  if (isNaN(value) || value <= 0) {
    return 0;
  }

  const chargePercentage = brandCharges[brand];
  if (chargePercentage !== undefined) {
    const charge = value * chargePercentage;
    let payout = value - charge;

    // Apply extra ₹5 charge if payout is less than ₹100
    if (!skipExtraCharge && payout > 0 && payout < 100) {
      payout = Math.max(0, payout - 5);
    }

    return payout;
  }
  return value;
};