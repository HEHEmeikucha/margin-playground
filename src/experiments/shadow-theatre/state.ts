import { adjust, initialLayout, type Layout, type Piece, type Pose } from "./engine";

export const shadowTheatreSlug = "shadow-theatre";
export type Result = "complete" | "front" | "side" | "both" | "bounds";
type State = Readonly<{ layout: Layout; history: readonly Layout[]; result: Result | null }>;
type Action =
  | { type: "adjust"; piece: Piece; delta: Partial<Pose> }
  | { type: "place"; base: Layout; layout: Layout }
  | { type: "undo" }
  | { type: "reset" }
  | { type: "check"; result: Result };

export const initialState: State = { layout: initialLayout, history: [], result: null };

function place(state: State, layout: Layout): State {
  if (state.layout.every((pose, piece) => {
    const next = layout[piece];
    return pose.x === next.x && pose.z === next.z && pose.turn === next.turn;
  })) return state;
  return { layout, history: [...state.history, state.layout], result: null };
}

export function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "adjust": return place(state, adjust(state.layout, action.piece, action.delta));
    case "place": return state.layout === action.base ? place(state, action.layout) : state;
    case "check": return { ...state, result: action.result };
    case "undo": {
      const previous = state.history.at(-1);
      return previous ? { layout: previous, history: state.history.slice(0, -1), result: null } : state;
    }
    case "reset": return initialState;
  }
}
