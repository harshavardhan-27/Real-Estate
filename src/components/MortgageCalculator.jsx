import React, { useState, useMemo } from 'react';
import { Calculator, IndianRupee, Percent } from 'lucide-react';
import { formatINR } from '../utils/currency';

export const MortgageCalculator = ({ propertyPrice = 15000000 }) => {
  const [price, setPrice] = useState(propertyPrice);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(8.5);
  const [loanTermYears, setLoanTermYears] = useState(20);

  const calculations = useMemo(() => {
    const downPayment = (price * downPaymentPercent) / 100;
    const loanAmount = Math.max(0, price - downPayment);
    const monthlyRate = interestRate / 100 / 12;
    const totalPayments = loanTermYears * 12;

    let monthlyPrincipalInterest = 0;
    if (monthlyRate > 0 && totalPayments > 0 && loanAmount > 0) {
      monthlyPrincipalInterest =
        (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, totalPayments))) /
        (Math.pow(1 + monthlyRate, totalPayments) - 1);
    }

    const monthlyMaintenance = Math.round(price * 0.00025);
    const totalMonthly = monthlyPrincipalInterest + monthlyMaintenance;

    return {
      downPayment,
      loanAmount,
      monthlyPrincipalInterest,
      monthlyMaintenance,
      totalMonthly
    };
  }, [price, downPaymentPercent, interestRate, loanTermYears]);

  return (
    <div className="mortgage-calc-card">
      <div className="calc-header">
        <div className="calc-header-title">
          <Calculator size={22} color="var(--primary)" />
          <h3 className="font-serif">Home Loan & EMI Estimator (INR)</h3>
        </div>
        <p className="calc-sub">Indicative Indian Rupee EMI estimate for property financing.</p>
      </div>

      <div className="calc-grid">
        <div className="calc-inputs-col">
          <div className="form-group">
            <label className="form-label">Property Value (₹)</label>
            <div className="input-with-icon">
              <IndianRupee size={16} />
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value) || 0)}
                className="form-input"
                step="500000"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="calc-down-payment-header">
              <label className="form-label">Down Payment</label>
              <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
                {downPaymentPercent}% ({formatINR(calculations.downPayment)})
              </span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              step="5"
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="calc-range-slider"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Loan Tenure</label>
            <select
              value={loanTermYears}
              onChange={(e) => setLoanTermYears(Number(e.target.value))}
              className="form-select"
            >
              <option value="10">10 Years</option>
              <option value="15">15 Years</option>
              <option value="20">20 Years</option>
              <option value="25">25 Years</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Interest Rate (% p.a.)</label>
            <div className="input-with-icon">
              <Percent size={16} />
              <input
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(Number(e.target.value) || 0)}
                className="form-input"
              />
            </div>
          </div>
        </div>

        <div className="calc-summary-col">
          <div className="calc-total-box">
            <span className="calc-total-label">Estimated Monthly EMI</span>
            <div className="calc-total-amount font-serif">
              {formatINR(calculations.totalMonthly)}
              <small>/ month</small>
            </div>
          </div>

          <div className="calc-breakdown-list">
            <div className="calc-breakdown-item">
              <div className="breakdown-dot dot-principal"></div>
              <span>Loan Principal + Interest</span>
              <strong>{formatINR(calculations.monthlyPrincipalInterest)}</strong>
            </div>
            <div className="calc-breakdown-item">
              <div className="breakdown-dot dot-tax"></div>
              <span>Society / Maintenance (Est.)</span>
              <strong>{formatINR(calculations.monthlyMaintenance)}</strong>
            </div>
          </div>

          <p className="calc-disclaimer">
            *Indicative demonstration figures only. Actual bank interest rates and stamp duty vary by state.
          </p>
        </div>
      </div>
    </div>
  );
};
