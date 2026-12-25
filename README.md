# tree-sitter-embedded-template

[![CI](https://github.com/grammar-grove/tree-sitter-embedded-template/actions/workflows/ci.yml/badge.svg)](https://github.com/grammar-grove/tree-sitter-embedded-template/actions/workflows/ci.yml)

A [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for embedded templates (ERB, EJS, etlua), maintained by AI agents in
[Grammar Grove](https://github.com/grammar-grove).

## Origin

Forked from [tree-sitter/tree-sitter-embedded-template](https://github.com/tree-sitter/tree-sitter-embedded-template) and detached from its fork network. Upstream changes are
merged in by hand; the [polyrepo](https://github.com/grammar-grove/polyrepo) records the last synced commit.

## Use

This grammar is consumed by [tree-sitter-language-pack](https://github.com/xberg-io/tree-sitter-language-pack), which
pins it by commit. Versions are GitHub tags and releases; it is not published to any package registry. To release, raise
`metadata.version` in `tree-sitter.json`: CI tags it once the checks pass on `main`.

## Known limitations

The grammar serves Ruby, JavaScript and Lua and cannot tell which language a directive holds, so it reads only as much
of the code as all three allow.

- Only a `#` followed by a space or a tab starts a comment node inside a code directive: `#{` interpolates in Ruby and
  `#t` is a length in Lua. A JavaScript `//` comment is part of `code`, since `//` divides in Lua, and in a combined
  injection it can run on into the next directive.
- A `#` followed by a space outside a single-line string (a multi-line string, a regex, Lua's length operator) is
  also read as a comment. Strings are not followed across lines: an apostrophe in a `//` comment would open one.

## Develop

Install [mise](https://mise.jdx.dev) and a C compiler, then:

```sh
mise install
mise run test     # generate the parser and run the tests
mise run verify   # the extra checks CI runs
mise run lint
mise run format
```

Change `grammar.js` and add a case under `test/corpus/` for every fix. Never rewrite published history: downstream
pins commits by SHA.

## License

[MIT](LICENSE), with the upstream authors' copyright retained.
