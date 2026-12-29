/**
 * Flags hardcoded user-visible strings.
 * Use centralized copy (future i18n / messages module).
 *
 * @type {import('eslint').Rule.RuleModule}
 */
const UI_STRING_ATTRS = new Set([
  "placeholder",
  "aria-label",
  "aria-labelledby",
  "alt",
  "label",
  "title",
  "description",
])

const TOAST_CALLEES = new Set(["success", "error", "info", "warning", "message", "promise"])

/** @param {string} value */
function isLikelyUiCopy(value) {
  const trimmed = value.trim()
  if (trimmed.length < 3) return false
  if (!/[\p{L}]/u.test(trimmed)) return false
  if (/^https?:\/\//i.test(trimmed)) return false
  if (/^\/admin[\w/-]*/.test(trimmed)) return false
  if (/^[\d\s.,:+%₺$€£-]+$/.test(trimmed)) return false
  return true
}

/** @param {import('eslint').Rule.RuleContext} context */
function reportUiString(context, node, value) {
  if (!isLikelyUiCopy(value)) return
  const preview = value.trim().length > 48 ? `${value.trim().slice(0, 45)}…` : value.trim()
  context.report({
    node,
    messageId: "hardcoded",
    data: { text: preview },
  })
}

module.exports = {
  meta: {
    type: "suggestion",
    docs: {
      description: "Disallow hardcoded user-visible UI strings in admin UI surfaces.",
    },
    schema: [],
    messages: {
      hardcoded:
        'Hardcoded UI text: "{{text}}". Move to a central copy source (e.g. `@/lib/admin/messages`).',
    },
  },
  create(context) {
    return {
      JSXText(node) {
        reportUiString(context, node, node.value)
      },
      JSXAttribute(node) {
        if (node.name.type !== "JSXIdentifier") return
        if (!UI_STRING_ATTRS.has(node.name.name)) return
        const value = node.value
        if (!value) return
        if (value.type === "Literal" && typeof value.value === "string") {
          reportUiString(context, node, value.value)
          return
        }
        if (
          value.type === "JSXExpressionContainer" &&
          value.expression.type === "Literal" &&
          typeof value.expression.value === "string"
        ) {
          reportUiString(context, node, value.expression.value)
        }
      },
      CallExpression(node) {
        if (node.callee.type !== "MemberExpression") return
        if (node.callee.property.type !== "Identifier") return
        if (!TOAST_CALLEES.has(node.callee.property.name)) return
        const first = node.arguments[0]
        if (!first || first.type !== "Literal" || typeof first.value !== "string") return
        reportUiString(context, first, first.value)
      },
    }
  },
}
