"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { Grid } from "@/components/layout/layout-primitives"
import { CalculatorWorkspace } from "@/components/tools/calculator"
import { ToolNumberField } from "@/components/tools/number-field"
import { ToolActions, ToolResult, ToolSettings } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"

type ScheduleRow = {
  month: number
  payment: number
  principal: number
  interest: number
  balance: number
}

const subscribeToLocale = () => () => {}
const getLocale = () => new Intl.NumberFormat().resolvedOptions().locale

export function LoanTool() {
  const [loanAmount, setLoanAmount] = useState("250000")
  const [annualRate, setAnnualRate] = useState("6.5")
  const [loanTermYears, setLoanTermYears] = useState("30")
  const [extraPayment, setExtraPayment] = useState("0")
  const locale = useSyncExternalStore(subscribeToLocale, getLocale, () => "en-US")
  const currency = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  })
  const formatCurrency = (value: number) => currency.format(value)
  const formatNullableCurrency = (value: number | null) => value == null ? "--" : formatCurrency(value)

  const result = useMemo(
    () => calculateLoan(loanAmount, annualRate, loanTermYears, extraPayment),
    [annualRate, extraPayment, loanAmount, loanTermYears],
  )

  const schedulePreview = result.schedule.filter(
    (row) => row.month <= 12 || row.month === result.schedule.length,
  )

  function applyPreset(amount: string, rate: string, term: string, extra = "0") {
    setLoanAmount(amount)
    setAnnualRate(rate)
    setLoanTermYears(term)
    setExtraPayment(extra)
  }

  const paymentSummary = result.monthlyPayment == null
    ? "Enter a loan amount, interest rate, and term."
    : result.extraPayment > 0
      ? formatCurrency(result.extraPayment) + " extra is applied to principal each month."
      : "Payment is principal and interest only."

  return (
    <CalculatorWorkspace
      title="Monthly Payment"
      settings={
        <ToolSettings title="Loan details">
          <ToolActions gap={2} role="group" aria-labelledby="loan-presets-title">
            <span id="loan-presets-title" className="text-mds-label">Presets</span>
            <Button variant="secondary" onClick={() => applyPreset("350000", "6.5", "30")}>
              30-Yr Home ($350k)
            </Button>
            <Button variant="secondary" onClick={() => applyPreset("300000", "5.8", "15")}>
              15-Yr Home ($300k)
            </Button>
            <Button variant="secondary" onClick={() => applyPreset("30000", "6.2", "5")}>
              5-Yr Auto ($30k)
            </Button>
            <Button variant="secondary" onClick={() => applyPreset("10000", "9.5", "3")}>
              3-Yr Personal ($10k)
            </Button>
          </ToolActions>
          <span id="loan-currency-unit" className="sr-only">US dollars</span>
          <span id="loan-rate-unit" className="sr-only">Percent per year</span>
          <span id="loan-term-unit" className="sr-only">Years</span>
          <Grid gap={3} tabletColumns={2}>
            <ToolNumberField
              id="loan-amount"
              label="Loan Amount"
              prefix="$"
              aria-describedby="loan-currency-unit"
              min={0}
              value={loanAmount}
              onChange={setLoanAmount}
            />
            <ToolNumberField
              id="annual-rate"
              label="Interest Rate"
              suffix="%"
              aria-describedby="loan-rate-unit"
              min={0}
              value={annualRate}
              onChange={setAnnualRate}
            />
            <ToolNumberField
              id="loan-term"
              label="Loan Term"
              suffix="years"
              aria-describedby="loan-term-unit"
              min={0}
              value={loanTermYears}
              onChange={setLoanTermYears}
            />
            <ToolNumberField
              id="extra-payment"
              label="Extra Monthly"
              prefix="$"
              aria-describedby="loan-currency-unit"
              min={0}
              value={extraPayment}
              onChange={setExtraPayment}
            />
          </Grid>
          <p className="text-mds-body-sm text-mds-muted-foreground">
            This estimate assumes a fixed annual interest rate converted to monthly interest and does
            not include taxes, insurance, origination fees, closing costs, or future rate changes.
          </p>
        </ToolSettings>
      }
      result={{
        label: "Required monthly payment",
        value: formatNullableCurrency(result.monthlyPayment),
        summary: paymentSummary,
        actions: <Badge>Fixed rate</Badge>,
        details: [
          { label: "Total Interest", value: formatNullableCurrency(result.totalInterest) },
          { label: "Total Paid", value: formatNullableCurrency(result.totalPaid) },
          { label: "Payoff Time", value: result.payoffLabel },
          { label: "Interest Saved", value: formatNullableCurrency(result.interestSaved) },
        ],
      }}
    >
      <ToolResult title="Amortization Preview" actions={<Badge>First year</Badge>}>
        <div role="region" aria-label="Amortization schedule table" tabIndex={0} className="overflow-x-auto rounded-mds-md border border-mds-border">
          <table className="w-full min-w-[20rem] border-collapse text-mds-body-sm">
            <caption className="sr-only">
              Amortization preview showing the first 12 monthly payments and final payoff month.
            </caption>
            <thead className="bg-mds-secondary text-mds-label text-mds-secondary-foreground">
              <tr>
                <th scope="col" className="px-mds-3 py-mds-2 text-left">
                  Month
                </th>
                <th scope="col" className="px-mds-3 py-mds-2 text-right">
                  Principal
                </th>
                <th scope="col" className="px-mds-3 py-mds-2 text-right">
                  Interest
                </th>
                <th scope="col" className="px-mds-3 py-mds-2 text-right">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody>
              {schedulePreview.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-mds-3 py-mds-4 text-left text-mds-muted-foreground">
                    Schedule rows will appear after valid loan details are entered.
                  </td>
                </tr>
              ) : (
                schedulePreview.map((row) => (
                  <tr key={row.month} className="even:bg-mds-background">
                    <th scope="row" className="px-mds-3 py-mds-2 text-left font-medium tabular-nums">
                      {row.month}
                    </th>
                    <td className="px-mds-3 py-mds-2 text-right tabular-nums">{formatCurrency(row.principal)}</td>
                    <td className="px-mds-3 py-mds-2 text-right tabular-nums">{formatCurrency(row.interest)}</td>
                    <td className="px-mds-3 py-mds-2 text-right tabular-nums">{formatCurrency(row.balance)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </ToolResult>
    </CalculatorWorkspace>
  )
}

function calculateLoan(loanAmountValue: string, annualRateValue: string, termYearsValue: string, extraPaymentValue: string) {
  const principal = Number(loanAmountValue)
  const annualRate = Number(annualRateValue)
  const termYears = Number(termYearsValue)
  const extraPayment = Math.max(0, Number(extraPaymentValue) || 0)
  const termMonths = Math.round(termYears * 12)

  if (
    !Number.isFinite(principal) ||
    !Number.isFinite(annualRate) ||
    !Number.isFinite(termYears) ||
    principal <= 0 ||
    annualRate < 0 ||
    termMonths <= 0
  ) {
    return emptyLoanResult(extraPayment)
  }

  const monthlyRate = annualRate / 100 / 12
  const monthlyPayment =
    monthlyRate === 0
      ? principal / termMonths
      : (principal * monthlyRate) / (1 - (1 + monthlyRate) ** -termMonths)

  const baseSchedule = buildSchedule(principal, monthlyRate, monthlyPayment, 0)
  const schedule = buildSchedule(principal, monthlyRate, monthlyPayment, extraPayment)
  const totalPaid = schedule.reduce((sum, row) => sum + row.payment, 0)
  const totalInterest = schedule.reduce((sum, row) => sum + row.interest, 0)
  const baseInterest = baseSchedule.reduce((sum, row) => sum + row.interest, 0)

  return {
    monthlyPayment,
    extraPayment,
    totalPaid,
    totalInterest,
    interestSaved: Math.max(0, baseInterest - totalInterest),
    payoffLabel: formatPayoff(schedule.length),
    schedule,
  }
}

function buildSchedule(principal: number, monthlyRate: number, monthlyPayment: number, extraPayment: number) {
  const schedule: ScheduleRow[] = []
  let balance = principal
  let month = 1

  while (balance > 0.005 && month <= 1200) {
    const interest = balance * monthlyRate
    const principalPayment = Math.min(balance, monthlyPayment - interest + extraPayment)
    const payment = principalPayment + interest
    balance = Math.max(0, balance - principalPayment)

    schedule.push({
      month,
      payment,
      principal: principalPayment,
      interest,
      balance,
    })

    month += 1
  }

  return schedule
}

function emptyLoanResult(extraPayment: number) {
  return {
    monthlyPayment: null,
    extraPayment,
    totalPaid: null,
    totalInterest: null,
    interestSaved: null,
    payoffLabel: "Not calculated",
    schedule: [],
  }
}

function formatPayoff(months: number) {
  if (months <= 0) {
    return "Not calculated"
  }

  const years = Math.floor(months / 12)
  const remainingMonths = months % 12

  if (years === 0) {
    return `${remainingMonths} mo`
  }

  if (remainingMonths === 0) {
    return `${years} yr`
  }

  return `${years} yr ${remainingMonths} mo`
}
