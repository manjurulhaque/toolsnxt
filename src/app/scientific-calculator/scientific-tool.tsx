"use client"

import { useMemo, useState } from "react"
import { Stack } from "@/components/layout/layout-primitives"
import { ResetButton } from "@/components/tools/actions"
import { TextEditor } from "@/components/tools/text-processing"
import { ToolActions, ToolResult, ToolSettings, ToolWorkspace } from "@/components/tools/workspace"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/surface"

type AngleMode = "deg" | "rad"

type HistoryItem = {
  expression: string
  result: string
}

type ButtonConfig = {
  label: string
  value: string
  accent?: boolean
}

const buttons: ButtonConfig[] = [
  { label: "sin", value: "sin(" },
  { label: "cos", value: "cos(" },
  { label: "tan", value: "tan(" },
  { label: "sqrt", value: "sqrt(" },
  { label: "C", value: "clear", accent: true },
  { label: "ln", value: "ln(" },
  { label: "log", value: "log(" },
  { label: "abs", value: "abs(" },
  { label: "x^y", value: "^" },
  { label: "Back", value: "backspace", accent: true },
  { label: "7", value: "7" },
  { label: "8", value: "8" },
  { label: "9", value: "9" },
  { label: "/", value: "/" },
  { label: "pi", value: "pi" },
  { label: "4", value: "4" },
  { label: "5", value: "5" },
  { label: "6", value: "6" },
  { label: "*", value: "*" },
  { label: "e", value: "e" },
  { label: "1", value: "1" },
  { label: "2", value: "2" },
  { label: "3", value: "3" },
  { label: "-", value: "-" },
  { label: "!", value: "!" },
  { label: "0", value: "0" },
  { label: ".", value: "." },
  { label: "(", value: "(" },
  { label: ")", value: ")" },
  { label: "+", value: "+" },
]

export function ScientificTool() {
  const [expression, setExpression] = useState("sin(30)+sqrt(144)")
  const [angleMode, setAngleMode] = useState<AngleMode>("deg")
  const [memory, setMemory] = useState(0)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [message, setMessage] = useState("Enter an expression or use the calculator keys.")
  const [error, setError] = useState("")

  const preview = useMemo(() => {
    if (!expression.trim()) {
      return ""
    }

    try {
      return formatResult(evaluateExpression(expression, angleMode))
    } catch {
      return ""
    }
  }, [angleMode, expression])

  function handleButton(button: ButtonConfig) {
    setError("")
    if (button.value === "clear") {
      setExpression("")
      setMessage("Expression cleared.")
      return
    }

    if (button.value === "backspace") {
      setExpression((current) => current.slice(0, -1))
      setMessage("Removed last character.")
      return
    }

    setExpression((current) => `${current}${button.value}`)
    setMessage(`${button.label} added.`)
  }

  function calculate() {
    if (!expression.trim()) {
      setError("Enter an expression before calculating.")
      return
    }

    try {
      const result = formatResult(evaluateExpression(expression, angleMode))
      setHistory((current) => [{ expression, result }, ...current].slice(0, 6))
      setExpression(result)
      setError("")
      setMessage("Calculated.")
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not evaluate that expression.")
    }
  }

  function loadResult(value: string) {
    setExpression(value)
    setError("")
    setMessage("Result loaded.")
  }

  function clearHistory() {
    setHistory([])
    setMessage("History cleared.")
  }

  function memoryAdd() {
    const value = getCurrentValue(expression, angleMode)
    if (value == null) {
      setMessage("Calculate a valid value before using memory.")
      return
    }

    setMemory((current) => current + value)
    setMessage("Added to memory.")
  }

  function memorySubtract() {
    const value = getCurrentValue(expression, angleMode)
    if (value == null) {
      setMessage("Calculate a valid value before using memory.")
      return
    }

    setMemory((current) => current - value)
    setMessage("Subtracted from memory.")
  }

  function memoryRecall() {
    setExpression((current) => `${current}${formatResult(memory)}`)
    setError("")
    setMessage("Memory recalled.")
  }

  function memoryClear() {
    setMemory(0)
    setMessage("Memory cleared.")
  }

  return (
    <ToolWorkspace settings={(
      <ToolSettings title="Calculation">
        <ToolActions role="group" aria-label="Angle mode" gap={2}>
          {(["deg", "rad"] as const).map((mode) => (
            <Button key={mode} aria-pressed={angleMode === mode} variant={angleMode === mode ? "primary" : "secondary"}
              onClick={() => {
                setAngleMode(mode)
                setError("")
                setMessage(mode.toUpperCase() + " mode selected.")
              }}>
              {mode.toUpperCase()}
            </Button>
          ))}
        </ToolActions>
        <TextEditor id="expression" label="Expression" value={expression} rows={4} mono
          placeholder="Example: sin(30)+sqrt(144)" run={{ onSubmit: calculate }}
          invalid={Boolean(error)} describedBy={error ? "scientific-expression-error" : undefined}
          onChange={(value) => {
            setExpression(value)
            setError("")
            setMessage("Expression updated.")
          }} />
        <div className="space-y-mds-2 rounded-mds-lg border border-mds-border bg-mds-background p-mds-4">
          <p id="scientific-preview-label" className="text-mds-body-sm text-mds-muted-foreground">Live preview</p>
          <output aria-labelledby="scientific-preview-label" htmlFor="expression"
            className="block min-h-9 wrap-anywhere font-mds-mono text-mds-h2">{preview || "?"}</output>
        </div>
        <ToolActions gap={2}>
          <Button onClick={calculate}>Calculate</Button>
        </ToolActions>
        <p id="scientific-expression-error" role="status"
          className={error ? "wrap-anywhere text-mds-body-sm text-mds-destructive-text" : "text-mds-body-sm text-mds-muted-foreground"}>
          {error || message}
        </p>
      </ToolSettings>
    )}>
      <Stack gap={4}>
        <ToolResult title="Functions" actions={<Badge>{angleMode.toUpperCase()}</Badge>}>
          <div className="space-y-mds-4 @container">
            <div className="grid grid-cols-4 gap-mds-2 @xs:grid-cols-5" role="group" aria-label="Calculator keypad">
              {buttons.map((button) => (
                <Button key={button.value} size="small" variant={button.accent ? "accent" : "secondary"}
                  className="px-mds-1!" aria-label={button.value === "clear" ? "Clear expression" : undefined}
                  title={button.value === "backspace" ? "Remove the last character" : undefined}
                  onClick={() => handleButton(button)}>
                  {button.label}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-4 gap-mds-2" role="group" aria-label="Calculator memory">
              <Button size="small" variant="secondary" className="px-mds-1!" title="Add to memory" onClick={memoryAdd}>M+</Button>
              <Button size="small" variant="secondary" className="px-mds-1!" title="Subtract from memory" onClick={memorySubtract}>M-</Button>
              <Button size="small" variant="secondary" className="px-mds-1!" title="Recall memory" onClick={memoryRecall}>MR</Button>
              <Button size="small" variant="secondary" className="px-mds-1!" title="Clear memory" onClick={memoryClear}>MC</Button>
            </div>
          </div>
        </ToolResult>
        <ToolResult title="History" actions={<Badge className="wrap-anywhere font-mds-mono">M = {formatResult(memory)}</Badge>}>
          <Stack gap={3}>
            {history.length === 0 ? (
              <p className="rounded-mds-md border border-dashed border-mds-input bg-mds-background p-mds-4 text-mds-body-sm text-mds-muted-foreground">
                Completed calculations will appear here.
              </p>
            ) : (
              <ol className="space-y-mds-2" aria-label="Completed calculations" role="list">
                {history.map((item, index) => (
                  <li key={item.expression + index}>
                    <Button variant="secondary" className="w-full justify-start text-left!" onClick={() => loadResult(item.result)}>
                      <span className="block wrap-anywhere font-mds-mono text-mds-caption">{item.expression}</span>
                      <span className="block wrap-anywhere font-mds-mono text-mds-body">{item.result}</span>
                    </Button>
                  </li>
                ))}
              </ol>
            )}
            <ToolActions>
              <ResetButton type="button" label="Clear History" onClick={clearHistory} />
            </ToolActions>
          </Stack>
        </ToolResult>
      </Stack>
    </ToolWorkspace>
  )
}

function getCurrentValue(expression: string, angleMode: AngleMode) {
  try {
    return evaluateExpression(expression, angleMode)
  } catch {
    return null
  }
}

function evaluateExpression(expression: string, angleMode: AngleMode) {
  const parser = new ExpressionParser(expression, angleMode)
  const value = parser.parse()

  if (!Number.isFinite(value)) {
    throw new Error("Result is not a finite number.")
  }

  return value
}

class ExpressionParser {
  private index = 0

  constructor(private readonly input: string, private readonly angleMode: AngleMode) {}

  parse(): number {
    const value = this.parseExpression()
    this.skipSpaces()

    if (this.index < this.input.length) {
      throw new Error(`Unexpected "${this.input[this.index]}".`)
    }

    return value
  }

  private parseExpression(): number {
    let value = this.parseTerm()

    while (true) {
      this.skipSpaces()

      if (this.match("+")) {
        value += this.parseTerm()
      } else if (this.match("-")) {
        value -= this.parseTerm()
      } else {
        return value
      }
    }
  }

  private parseTerm(): number {
    let value = this.parsePower()

    while (true) {
      this.skipSpaces()

      if (this.match("*")) {
        value *= this.parsePower()
      } else if (this.match("/")) {
        value /= this.parsePower()
      } else if (this.match("%")) {
        value %= this.parsePower()
      } else {
        return value
      }
    }
  }

  private parsePower(): number {
    let value = this.parseUnary()
    this.skipSpaces()

    if (this.match("^")) {
      value = value ** this.parsePower()
    }

    return value
  }

  private parseUnary(): number {
    this.skipSpaces()

    if (this.match("+")) {
      return this.parseUnary()
    }

    if (this.match("-")) {
      return -this.parseUnary()
    }

    return this.parsePostfix()
  }

  private parsePostfix(): number {
    let value = this.parsePrimary()

    while (true) {
      this.skipSpaces()

      if (!this.match("!")) {
        return value
      }

      value = factorial(value)
    }
  }

  private parsePrimary(): number {
    this.skipSpaces()

    if (this.match("(")) {
      const value = this.parseExpression()
      this.expect(")")
      return value
    }

    if (this.isNumberStart()) {
      return this.parseNumber()
    }

    if (this.isIdentifierStart()) {
      const identifier = this.parseIdentifier().toLowerCase()

      if (identifier === "pi") {
        return Math.PI
      }

      if (identifier === "e") {
        return Math.E
      }

      this.expect("(")
      const value = this.parseExpression()
      this.expect(")")
      return this.applyFunction(identifier, value)
    }

    throw new Error("Expected a number, constant, function, or parenthesis.")
  }

  private applyFunction(name: string, value: number): number {
    switch (name) {
      case "sin":
        return Math.sin(this.toRadians(value))
      case "cos":
        return Math.cos(this.toRadians(value))
      case "tan":
        return Math.tan(this.toRadians(value))
      case "asin":
        return this.fromRadians(Math.asin(value))
      case "acos":
        return this.fromRadians(Math.acos(value))
      case "atan":
        return this.fromRadians(Math.atan(value))
      case "sqrt":
        return Math.sqrt(value)
      case "ln":
        return Math.log(value)
      case "log":
        return Math.log10(value)
      case "abs":
        return Math.abs(value)
      case "exp":
        return Math.exp(value)
      default:
        throw new Error(`Unknown function "${name}".`)
    }
  }

  private toRadians(value: number): number {
    return this.angleMode === "deg" ? (value * Math.PI) / 180 : value
  }

  private fromRadians(value: number): number {
    return this.angleMode === "deg" ? (value * 180) / Math.PI : value
  }

  private parseNumber(): number {
    const start = this.index

    while (/[0-9.]/.test(this.input[this.index] ?? "")) {
      this.index += 1
    }

    if (/[eE]/.test(this.input[this.index] ?? "")) {
      this.index += 1
      if (/[+-]/.test(this.input[this.index] ?? "")) {
        this.index += 1
      }
      while (/[0-9]/.test(this.input[this.index] ?? "")) {
        this.index += 1
      }
    }

    const value = Number(this.input.slice(start, this.index))
    if (!Number.isFinite(value)) {
      throw new Error("Invalid number.")
    }

    return value
  }

  private parseIdentifier(): string {
    const start = this.index

    while (/[A-Za-z]/.test(this.input[this.index] ?? "")) {
      this.index += 1
    }

    return this.input.slice(start, this.index)
  }

  private isNumberStart(): boolean {
    return /[0-9.]/.test(this.input[this.index] ?? "")
  }

  private isIdentifierStart(): boolean {
    return /[A-Za-z]/.test(this.input[this.index] ?? "")
  }

  private match(value: string): boolean {
    if (this.input.startsWith(value, this.index)) {
      this.index += value.length
      return true
    }

    return false
  }

  private expect(value: string) {
    this.skipSpaces()

    if (!this.match(value)) {
      throw new Error(`Expected "${value}".`)
    }
  }

  private skipSpaces() {
    while (/\s/.test(this.input[this.index] ?? "")) {
      this.index += 1
    }
  }
}

function factorial(value: number) {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error("Factorial only works with non-negative integers.")
  }

  if (value > 170) {
    throw new Error("Factorial is too large.")
  }

  let result = 1
  for (let index = 2; index <= value; index += 1) {
    result *= index
  }

  return result
}

function formatResult(value: number) {
  if (Math.abs(value) >= 1e12 || (Math.abs(value) > 0 && Math.abs(value) < 1e-8)) {
    return value.toExponential(10).replace(/\.?0+e/, "e")
  }

  return Number(value.toPrecision(12)).toString()
}
