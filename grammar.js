/**
 * @file Embedded Template grammar for tree-sitter
 * @author Max Brunsfeld <maxbrunsfeld@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: "embedded_template",

  extras: (_) => [],

  rules: {
    template: ($) =>
      repeat(choice($.directive, $.output_directive, $.comment_directive, $.graphql_directive, $.content)),

    // Strings are lexed so that a `#` inside one is not taken for a comment. A `%` before `>` stays out of them: `%>`
    // closes the directive even inside a string. An escaped quote is not part of one either, so that an unterminated
    // string is scanned only as far as the next quote.
    code: ($) =>
      repeat1(
        choice(
          /[^%=_#"'-]+|[%=_#"'-]/,
          token(seq('"', /([^"\\\n%]|\\[^\n%"]|%+[^%>"\\\n])*%*/, '"')),
          token(seq("'", /([^'\\\n%]|\\[^\n%']|%+[^%>'\\\n])*%*/, "'")),
          alias($._line_comment, $.comment),
          "%%>",
        ),
      ),

    // A `# ` comment is its own node so that injections, which skip child nodes, do not see it: in a combined
    // injection it would otherwise run on into the following directives. A trailing `-`, `_` or `=` is left for the
    // closing delimiter.
    _line_comment: (_) => token(seq(/#[ \t]/, /([^\n%=_-]|[=_-]+[^\n%=_-]|%[^>%\n=_-])*/)),

    _comment_body: (_) => repeat1(choice(/[^%=_-]+|[%=_-]/, "%%>")),

    content: (_) => prec.right(repeat1(choice(/[^<]+|</, "<%%"))),

    directive: ($) => seq(choice("<%", "<%_", "<%|", "<%~"), optional($.code), choice("%>", "-%>", "_%>")),

    output_directive: ($) =>
      seq(choice("<%=", "<%==", "<%|=", "<%|==", "<%-"), optional($.code), choice("%>", "-%>", "=%>", "_%>")),

    comment_directive: ($) => seq("<%#", optional(alias($._comment_body, $.comment)), "%>"),

    graphql_directive: ($) => seq("<%graphql", optional($.code), "%>"),
  },
});
