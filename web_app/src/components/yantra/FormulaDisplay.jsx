import React, { useState, useMemo } from "react";
import { Copy, Check, ChevronDown, ChevronUp } from "lucide-react";

/**
 * Smart formula parser that extracts:
 * - Main formula (first line or before "Where:")
 * - Variables (after "Where:" or similar)
 * - Explanations (additional context)
 */
const parseFormula = (formulaText) => {
  if (!formulaText) return null;

  const lines = formulaText.split('\n').map(line => line.trim()).filter(line => line);
  
  // Check if this is a complex multi-section formula (like Samrat Yantra)
  // These have multiple section headers like "GNOMON DIMENSIONS:", "QUADRANT / DIAL DIMENSIONS:", etc.
  const hasMultipleSections = /^[A-Z][A-Z\s/]+DIMENSIONS?:/i.test(formulaText) || 
                             /^[A-Z][A-Z\s/]+CALCULATION:/i.test(formulaText) ||
                             /^[A-Z][A-Z\s/]+CONVERSION:/i.test(formulaText) ||
                             /^[A-Z][A-Z\s/]+COORDINATES:/i.test(formulaText) ||
                             /^[A-Z][A-Z\s/]+CURVATURE:/i.test(formulaText);
  
  // If it's a complex multi-section formula, display it in full
  if (hasMultipleSections) {
    return {
      mainFormula: formulaText,
      variables: [],
      hasStructure: false,
      isComplexFormula: true,
    };
  }
  
  // Check for structured format (with "Where:" or similar)
  const whereIndex = lines.findIndex(line => 
    /^(where|variables|definitions?|parameters?):?$/i.test(line)
  );

  if (whereIndex >= 0) {
    const mainFormula = lines.slice(0, whereIndex).join('\n');
    const variablesText = lines.slice(whereIndex + 1).join('\n');
    
    // Parse variables (format: "X = Description" or "X: Description")
    const variables = variablesText
      .split('\n')
      .map(line => {
        const match = line.match(/^([A-Za-zα-ωΑ-Ω_][A-Za-zα-ωΑ-Ω0-9_°]*)\s*[=:]\s*(.+)$/);
        if (match) {
          return { symbol: match[1].trim(), description: match[2].trim() };
        }
        return null;
      })
      .filter(Boolean);

    return {
      mainFormula,
      variables,
      hasStructure: true,
    };
  }

  // Simple formula - check if it's multi-line
  if (lines.length === 1) {
    return {
      mainFormula: lines[0],
      variables: [],
      hasStructure: false,
    };
  }

  // Multi-line without structure - treat first line as main, rest as context
  return {
    mainFormula: lines[0],
    variables: [],
    explanation: lines.slice(1).join('\n'),
    hasStructure: false,
  };
};

export const FormulaDisplay = ({ formula, className = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => parseFormula(formula), [formula]);

  if (!parsed) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formula);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // For complex formulas, don't show expandable sections - display full formula
  const isLongFormula = formula.length > 100 || parsed.variables.length > 3;
  const shouldShowExpand = !parsed.isComplexFormula && (isLongFormula || parsed.variables.length > 0 || parsed.explanation);

  // Format main formula for display (handle long lines)
  const formatMainFormula = (formula, isComplex = false) => {
    // For complex multi-section formulas, don't try to format them
    if (isComplex) {
      return formula;
    }
    
    // For very long single-line formulas, break at operators for better readability
    if (formula.length > 100 && !formula.includes('\n')) {
      // Smart breaking: preserve readability
      return formula
        .replace(/\s*=\s*/g, ' =\n')
        .replace(/\s*\+\s*/g, ' +\n')
        .replace(/\s*-\s*/g, ' -\n')
        .replace(/\s*\/\s*/g, ' /\n')
        .replace(/\s*\*\s*/g, ' *\n')
        .replace(/\s*,\s*/g, ',\n');
    }
    return formula;
  };

  const formattedMain = formatMainFormula(parsed.mainFormula, parsed.isComplexFormula);

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-xs uppercase tracking-[0.6em] text-[#06B6D4] font-bold">
          Formula
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="p-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-colors group"
            title="Copy formula"
            aria-label="Copy formula to clipboard"
          >
            {copied ? (
              <Check size={14} className="text-[#10B981]" />
            ) : (
              <Copy size={14} className="text-white/60 group-hover:text-white" />
            )}
          </button>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-gradient-to-br from-black/40 via-black/30 to-black/40 backdrop-blur-sm overflow-hidden">
        {/* Main Formula - Always Visible */}
        <div className="p-4 md:p-5 bg-gradient-to-r from-[#06B6D4]/5 via-transparent to-[#d4a574]/5">
          <div className="font-mono text-base md:text-lg lg:text-xl text-white font-semibold leading-relaxed whitespace-pre-wrap break-words">
            {formattedMain}
          </div>
        </div>

        {/* Expandable Details Section */}
        {shouldShowExpand && (
          <>
            {/* Variables Section */}
            {parsed.variables.length > 0 && (
              <div className={`border-t border-white/10 transition-all duration-300 ${
                isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
              }`}>
                <div className="p-4 space-y-3">
                  <h4 className="text-xs uppercase tracking-[0.4em] text-white/50 font-semibold">
                    Variables
                  </h4>
                  <div className="grid gap-2.5">
                    {parsed.variables.map((varItem, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-2.5 rounded-lg bg-white/5 border border-white/5"
                      >
                        <span className="font-mono text-sm font-bold text-[#06B6D4] min-w-[60px] flex-shrink-0">
                          {varItem.symbol}
                        </span>
                        <span className="text-sm text-white/70 leading-relaxed flex-1">
                          {varItem.description}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Explanation Section */}
            {parsed.explanation && (
              <div className={`border-t border-white/10 transition-all duration-300 ${
                isExpanded ? 'max-h-[300px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
              }`}>
                <div className="p-4">
                  <h4 className="text-xs uppercase tracking-[0.4em] text-white/50 font-semibold mb-2">
                    Explanation
                  </h4>
                  <p className="text-sm text-white/60 leading-relaxed whitespace-pre-wrap">
                    {parsed.explanation}
                  </p>
                </div>
              </div>
            )}

            {/* Expand/Collapse Button */}
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full p-3 border-t border-white/10 bg-white/5 hover:bg-white/10 transition-colors flex items-center justify-center gap-2 text-xs font-semibold text-white/70 hover:text-white uppercase tracking-wider"
              aria-expanded={isExpanded}
            >
              {isExpanded ? (
                <>
                  <ChevronUp size={14} />
                  Hide Details
                </>
              ) : (
                <>
                  <ChevronDown size={14} />
                  Show Details
                </>
              )}
            </button>
          </>
        )}

        {/* Full Formula View (for very long formulas) */}
        {isLongFormula && !shouldShowExpand && (
          <div className="border-t border-white/10 p-3">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-white/70 hover:text-white uppercase tracking-wider transition-colors"
            >
              {isExpanded ? (
                <>
                  <ChevronUp size={14} />
                  Show Less
                </>
              ) : (
                <>
                  <ChevronDown size={14} />
                  Show Full Formula
                </>
              )}
            </button>
            {isExpanded && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <pre className="text-sm font-mono text-white/80 whitespace-pre-wrap break-words">
                  {formula}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

