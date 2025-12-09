import React, { useState, useMemo } from "react";
import { Copy, Check, ChevronDown, ChevronUp } from "lucide-react";

/**
 * Smart formula parser that extracts:
 * - Main formula sections (grouped by headers)
 * - Variables (after "Where:" or similar)
 * - Explanations (additional context)
 */
const parseFormula = (formulaText) => {
  if (!formulaText) return null;

  const lines = formulaText.split('\n').map(line => line.trim()).filter(line => line);
  
  // Check if this is a comprehensive multi-section formula
  // Look for section headers (ALL CAPS followed by colon)
  const sectionHeaders = lines
    .map((line, idx) => ({ line, idx }))
    .filter(({ line }) => /^[A-Z][A-Z\s]+:/.test(line));
  
  if (sectionHeaders.length > 0) {
    // Multi-section formula - extract all sections
    const sections = [];
    const allVariables = [];
    
    for (let i = 0; i < sectionHeaders.length; i++) {
      const startIdx = sectionHeaders[i].idx;
      const endIdx = i < sectionHeaders.length - 1 
        ? sectionHeaders[i + 1].idx 
        : lines.length;
      
      const sectionLines = lines.slice(startIdx, endIdx);
      const sectionText = sectionLines.join('\n');
      
      // Extract formula and variables from this section
      const whereMatch = sectionText.match(/(.+?)(?:Where:|Variables?:|Definitions?:)(.+)/is);
      
      if (whereMatch) {
        const formulaPart = whereMatch[1].trim();
        const variablesPart = whereMatch[2].trim();
        
        // Parse variables
        const vars = variablesPart
          .split('\n')
          .map(line => {
            // Match "- X = Description" or "- X: Description" or "X = Description"
            const match = line.replace(/^-\s*/, '').match(/^([A-Za-zα-ωΑ-Ω_][A-Za-zα-ωΑ-Ω0-9_°\s]+?)\s*[=:]\s*(.+)$/);
            if (match) {
              return { symbol: match[1].trim(), description: match[2].trim() };
            }
            return null;
          })
          .filter(Boolean);
        
        sections.push({
          header: sectionLines[0],
          formula: formulaPart,
          variables: vars,
        });
        
        allVariables.push(...vars);
      } else {
        // No "Where:" in this section, just formula
        sections.push({
          header: sectionLines[0],
          formula: sectionLines.slice(1).join('\n'),
          variables: [],
        });
      }
    }
    
    // Main formula is the first section's formula
    const mainFormula = sections.length > 0 ? sections[0].formula : lines[0];
    
    return {
      mainFormula,
      variables: allVariables,
      sections: sections,
      hasStructure: true,
      isMultiSection: true,
    };
  }
  
  // Check for single "Where:" section
  const whereIndex = lines.findIndex(line => 
    /^(where|variables|definitions?|parameters?):?$/i.test(line)
  );

  if (whereIndex >= 0) {
    const mainFormula = lines.slice(0, whereIndex).join('\n');
    const variablesText = lines.slice(whereIndex + 1).join('\n');
    
    // Parse variables
    const variables = variablesText
      .split('\n')
      .map(line => {
        const cleanLine = line.replace(/^-\s*/, '');
        const match = cleanLine.match(/^([A-Za-zα-ωΑ-Ω_][A-Za-zα-ωΑ-Ω0-9_°\s]+?)\s*[=:]\s*(.+)$/);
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
      isMultiSection: false,
    };
  }

  // Simple formula - check if it's multi-line
  if (lines.length === 1) {
    return {
      mainFormula: lines[0],
      variables: [],
      hasStructure: false,
      isMultiSection: false,
    };
  }

  // Multi-line without structure - treat first line as main, rest as context
  return {
    mainFormula: lines[0],
    variables: [],
    explanation: lines.slice(1).join('\n'),
    hasStructure: false,
    isMultiSection: false,
  };
};

export const FormulaDisplay = ({ formula, className = "" }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const parsed = useMemo(() => {
    try {
      return parseFormula(formula);
    } catch (error) {
      console.error('Error parsing formula:', error);
      return null;
    }
  }, [formula]);

  if (!parsed || !formula) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formula);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const isLongFormula = formula.length > 100 || parsed.variables.length > 3 || parsed.isMultiSection;
  const shouldShowExpand = isLongFormula || parsed.variables.length > 0 || parsed.explanation || (parsed.sections && parsed.sections.length > 1);

  // Format main formula for display (handle long lines)
  const formatMainFormula = (formula) => {
    if (!formula || typeof formula !== 'string') return '';
    
    // For very long single-line formulas, break at operators for better readability
    if (formula.length > 100 && !formula.includes('\n')) {
      // Smart breaking: preserve readability, but avoid breaking inside parentheses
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

  const formattedMain = formatMainFormula(parsed.mainFormula);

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
          {parsed.isMultiSection && parsed.sections ? (
            <div className="space-y-2">
              <div className="font-mono text-base md:text-lg text-white font-semibold leading-relaxed">
                {parsed.sections[0].header}
              </div>
              <div className="font-mono text-sm md:text-base text-white/90 leading-relaxed whitespace-pre-wrap break-words">
                {parsed.sections[0].formula.split('\n').slice(0, 3).join('\n')}
                {parsed.sections[0].formula.split('\n').length > 3 && '...'}
              </div>
            </div>
          ) : (
            <div className="font-mono text-base md:text-lg lg:text-xl text-white font-semibold leading-relaxed whitespace-pre-wrap break-words">
              {formattedMain}
            </div>
          )}
        </div>

        {/* Expandable Details Section */}
        {shouldShowExpand && (
          <>
            {/* Multi-Section Formulas */}
            {parsed.isMultiSection && parsed.sections && (
              <div className={`border-t border-white/10 transition-all duration-300 ${
                isExpanded ? 'max-h-[800px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
              }`}>
                <div className="p-4 space-y-4 max-h-[700px] overflow-y-auto">
                  {parsed.sections.map((section, sectionIdx) => (
                    <div key={sectionIdx} className="space-y-3 pb-4 border-b border-white/5 last:border-0">
                      <h4 className="text-xs uppercase tracking-[0.4em] text-[#06B6D4] font-semibold">
                        {section.header}
                      </h4>
                      <pre className="text-sm font-mono text-white/90 leading-relaxed whitespace-pre-wrap bg-black/20 p-3 rounded-lg border border-white/5">
                        {section.formula}
                      </pre>
                      {section.variables.length > 0 && (
                        <div className="grid gap-2 ml-4">
                          {section.variables.map((varItem, varIdx) => (
                            <div
                              key={varIdx}
                              className="flex items-start gap-2 text-xs"
                            >
                              <span className="font-mono font-bold text-[#d4a574] min-w-[50px] flex-shrink-0">
                                {varItem.symbol}
                              </span>
                              <span className="text-white/60 leading-relaxed flex-1">
                                {varItem.description}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Single Section Variables */}
            {!parsed.isMultiSection && parsed.variables.length > 0 && (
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
            {!parsed.isMultiSection && parsed.explanation && (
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

