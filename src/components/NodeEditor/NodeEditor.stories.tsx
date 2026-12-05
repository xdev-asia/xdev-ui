import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { NODE_EDITOR, NODE_EDITOR_MIME, nodeGraphHasCycle, nodeGraphSnap } from "../../nodeGraph";
import type { IconName } from "../../icons";
import { Button } from "../Button/Button";
import { NodeEditor, type NodeEditorEdge, type NodeEditorHandle, type NodeEditorNode, type NodeEditorProps } from "./NodeEditor";

const NODES: NodeEditorNode[] = [
  { id: "trigger", x: 0, y: 48, title: "Trigger", detail: "Every day at 09:00", icon: "clock", inputs: [], outputs: [{ id: "out" }] },
  { id: "topic", x: 312, y: 48, title: "Topic", detail: "Trending in tech", icon: "sparkle", inputs: [{ id: "in" }], outputs: [{ id: "out" }] },
  { id: "check", x: 624, y: 48, title: "Topic is new", detail: "Not posted in 30 days", icon: "filter", inputs: [{ id: "in" }], outputs: [{ id: "yes", label: "yes" }, { id: "no", label: "no" }] },
  { id: "script", x: 936, y: 0, title: "Script", detail: "gpt-x · 20s", icon: "file-text", inputs: [{ id: "in" }], outputs: [{ id: "out" }] },
  { id: "voice", x: 1248, y: 0, title: "Voice", detail: "Pick a voice", icon: "mic", invalid: true, inputs: [{ id: "in" }], outputs: [{ id: "out" }] },
  { id: "render", x: 1560, y: 0, title: "Render", detail: "1080 x 1920", icon: "image", inputs: [{ id: "in" }], outputs: [{ id: "out" }] },
  { id: "post", x: 1872, y: 0, title: "Post", detail: "TikTok, YouTube Shorts", icon: "send", inputs: [{ id: "in" }], outputs: [] },
];
const EDGES: NodeEditorEdge[] = [
  { id: "e1", from: "trigger", fromPort: "out", to: "topic", toPort: "in" },
  { id: "e2", from: "topic", fromPort: "out", to: "check", toPort: "in" },
  { id: "e3", from: "check", fromPort: "yes", to: "script", toPort: "in" },
  { id: "e4", from: "script", fromPort: "out", to: "voice", toPort: "in" },
];
const RUN: Record<string, Pick<NodeEditorNode, "state" | "detail">> = {
  trigger: { state: "done", detail: "Done at 09:00" },
  topic: { state: "done", detail: "Done: AI chips" },
  check: { state: "done", detail: "Done: yes" },
  script: { state: "running", detail: "Running · 12s" },
  voice: { state: "waiting", detail: "Waiting for the script" },
  render: { state: "idle", detail: "Not started" },
  post: { state: "failed", detail: "Failed: account not linked" },
};
const PALETTE: Array<{ kind: string; title: string; icon: IconName }> = [
  { kind: "voice", title: "Voice", icon: "mic" },
  { kind: "render", title: "Render", icon: "image" },
  { kind: "post", title: "Post", icon: "send" },
];

let seq = 0;
const make = (kind: string, at: { x: number; y: number }): NodeEditorNode => {
  const p = PALETTE.find((k) => k.kind === kind)!;
  return { id: `${kind}-${++seq}`, x: at.x, y: at.y, title: p.title, detail: "New step", icon: p.icon, inputs: [{ id: "in" }], outputs: kind === "post" ? [] : [{ id: "out" }] };
};

function Demo(props: Partial<NodeEditorProps> & { run?: boolean }) {
  const { run, ...rest } = props;
  const [nodes, setNodes] = useState(run ? NODES.map((n) => ({ ...n, ...RUN[n.id] })) : NODES);
  const [edges, setEdges] = useState(run ? [...EDGES, { id: "e5", from: "voice", fromPort: "out", to: "render", toPort: "in" }, { id: "e6", from: "render", fromPort: "out", to: "post", toPort: "in" }] : EDGES);
  const [selected, setSelected] = useState<string | null>(null);
  const editor = useRef<NodeEditorHandle>(null);
  const add = (kind: string) => {
    const c = editor.current?.center() ?? { x: 0, y: 0 };
    const node = make(kind, { x: nodeGraphSnap(c.x - NODE_EDITOR.w / 2), y: nodeGraphSnap(c.y - NODE_EDITOR.head / 2) });
    setNodes((ns) => [...ns, node]);
    setSelected(node.id);
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {!props.readOnly && (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {PALETTE.map((p) => (
            <Button key={p.kind} size="sm" icon={p.icon} draggable onDragStart={(e) => e.dataTransfer.setData(NODE_EDITOR_MIME, p.kind)} onClick={() => add(p.kind)}>
              {`Add ${p.title.toLowerCase()}`}
            </Button>
          ))}
        </div>
      )}
      <NodeEditor
        ref={editor}
        label="Video workflow"
        nodes={nodes}
        edges={edges}
        selected={selected}
        onSelect={setSelected}
        onMove={(id, x, y) => setNodes((ns) => ns.map((n) => (n.id === id ? { ...n, x, y } : n)))}
        onConnect={(c) => setEdges((es) => [...es, { id: `e-${c.from}-${c.fromPort}-${c.to}-${c.toPort}`, ...c }])}
        onDelete={(id) => {
          setNodes((ns) => ns.filter((n) => n.id !== id));
          setEdges((es) => es.filter((e) => e.id !== id && e.from !== id && e.to !== id));
          setSelected(null);
        }}
        canConnect={(c) => !nodeGraphHasCycle(edges, c)}
        onDropItem={(kind, at) => setNodes((ns) => [...ns, make(kind, at)])}
        {...rest}
      />
    </div>
  );
}

const meta = {
  title: "Display/NodeEditor",
  component: Demo,
} satisfies Meta<typeof Demo>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Editing: Story = {};
export const Run: Story = { args: { run: true, readOnly: true } };
export const Empty: Story = { render: () => <NodeEditor label="Video workflow" nodes={[]} edges={[]} /> };
export const Vietnamese: Story = {
  args: {
    label: "Quy trình video",
    labels: {
      zoomIn: "Phóng to",
      zoomOut: "Thu nhỏ",
      fit: "Vừa khung",
      controls: "Thu phóng",
      deleteEdge: "Xoá kết nối",
      input: "đầu vào",
      output: "đầu ra",
      connectFrom: (port, node) => `Nối từ ${port} của ${node}`,
      connectTo: (port, node) => `Nối vào ${port} của ${node}`,
      connecting: (port, node) => `Đang nối từ ${port} của ${node}. Chọn một đầu vào, hoặc nhấn Escape để huỷ.`,
      cancelConnect: "Huỷ",
      edge: (fromNode, fromPort, toNode, toPort) => `Kết nối từ ${fromPort} của ${fromNode} đến ${toPort} của ${toNode}`,
    },
  },
};
