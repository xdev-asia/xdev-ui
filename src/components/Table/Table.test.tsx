import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Table, Tbody, Td, Th, Thead, Tr } from "./Table";

describe("Table", () => {
  it("draws on the DataTable frame and names the table with a hidden caption", () => {
    const html = renderToStaticMarkup(
      <Table caption="Members" className="min-w" data-testid="t">
        <Thead>
          <Tr>
            <Th>Name</Th>
          </Tr>
        </Thead>
      </Table>,
    );
    expect(html).toBe('<div class="x-table-wrap"><table data-testid="t" class="x-table min-w"><caption class="x-sr-only">Members</caption><thead><tr><th>Name</th></tr></thead></table></div>');
  });

  it("bare drops the frame; wrapClassName reaches the frame", () => {
    const html = renderToStaticMarkup(<Table bare wrapClassName="mt-2" aria-label="Keys"><Tbody /></Table>);
    expect(html).toContain('<div class="x-table-wrap mt-2" data-bare="">');
    expect(html).toContain('<table aria-label="Keys" class="x-table">');
    expect(html).not.toContain("<caption");
  });

  it("passes colSpan, scope, data hooks and handlers through, for detail rows and row headers", () => {
    const onClick = vi.fn();
    const html = renderToStaticMarkup(
      <Table aria-label="Runs">
        <Tbody>
          <Tr data-run="r1" onClick={onClick} selected>
            <Th scope="row">r1</Th>
            <Td>ok</Td>
          </Tr>
          <Tr>
            <Td colSpan={2}>detail</Td>
          </Tr>
        </Tbody>
      </Table>,
    );
    expect(html).toContain('<tr data-run="r1" data-selected=""><th scope="row">r1</th><td>ok</td></tr>');
    expect(html).toContain('<td colSpan="2">detail</td>');
    expect((Tr({ onClick, children: null }) as any).props.onClick).toBe(onClick);
  });

  it("Th and Td take the DataTable column switches", () => {
    const html = renderToStaticMarkup(
      <Table aria-label="Usage">
        <Tbody>
          <Tr>
            <Td mono>key_8f2c</Td>
            <Td align="end">1,284</Td>
            <Td width="min" className="actions">…</Td>
            <Th align="end" width="auto">Total</Th>
          </Tr>
        </Tbody>
      </Table>,
    );
    expect(html).toContain('<td class="ws-mono">key_8f2c</td>');
    expect(html).toContain('<td data-align="end">1,284</td>');
    expect(html).toContain('<td class="actions" data-width="min">…</td>');
    expect(html).toContain('<th data-align="end">Total</th>');
    expect(html).not.toContain(' align="');
    expect(html).not.toContain(' width="');
  });

  it("styles row headers in the body and the bare frame", () => {
    const css = readFileSync(new URL("../../styles/data.css", import.meta.url), "utf8");
    expect(css).toMatch(/\.x-table-wrap\[data-bare\] \{ border: 0; border-radius: 0; background: transparent; \}/);
    expect(css).toContain(".x-table tbody th { background: transparent; }");
  });
});
