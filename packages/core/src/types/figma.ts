export type PaintType =
  | "SOLID"
  | "GRADIENT_LINEAR"
  | "GRADIENT_RADIAL"
  | "GRADIENT_ANGULAR"
  | "GRADIENT_DIAMOND"
  | "IMAGE"
  | "EMOJI";

export interface Paint {
  type: PaintType;
  opacity?: number;
  visible?: boolean;
  color?: { r: number; g: number; b: number; a: number };
  boundVariables?: Record<string, VariableAlias>;
}

export interface VariableAlias {
  type: "VARIABLE_ALIAS";
  id: string;
}

export interface VariableBinding {
  id: string;
}

export type BoundVariables = Record<
  string,
  VariableBinding | VariableBinding[]
>;

export interface TextStyle {
  fontFamily?: string;
  fontPostScriptName?: string;
  fontSize?: number;
  fontWeight?: number;
  lineHeightPx?: number;
  lineHeightPercent?: number;
  lineHeightUnit?: "PIXELS" | "FONT_SIZE_%" | "INTRINSIC_%";
  letterSpacing?: number;
  letterSpacingUnit?: "PIXELS" | "PERCENT";
}

export interface Effect {
  type: "DROP_SHADOW" | "INNER_SHADOW" | "LAYER_BLUR" | "BACKGROUND_BLUR";
  visible?: boolean;
  boundVariables?: Record<string, VariableBinding>;
}

export type NodeType =
  | "DOCUMENT"
  | "CANVAS"
  | "FRAME"
  | "GROUP"
  | "COMPONENT_SET"
  | "COMPONENT"
  | "INSTANCE"
  | "TEXT"
  | "RECTANGLE"
  | "ELLIPSE"
  | "VECTOR"
  | "BOOLEAN_OPERATION"
  | "SECTION"
  | "SLICE";

export type ComponentPropertyType = "BOOLEAN" | "TEXT" | "INSTANCE_SWAP" | "VARIANT";

export interface ComponentPropertyDefinition {
  type: ComponentPropertyType;
  defaultValue: string | boolean;
  variantOptions?: string[];
}

export interface FigmaNode {
  id: string;
  name: string;
  type: NodeType;

  fills?: Paint[];
  strokes?: Paint[];
  effects?: Effect[];

  styleId?: string;
  styles?: Record<string, string>;
  boundVariables?: BoundVariables;

  layoutMode?: "NONE" | "HORIZONTAL" | "VERTICAL";
  paddingLeft?: number;
  paddingRight?: number;
  paddingTop?: number;
  paddingBottom?: number;
  itemSpacing?: number;
  counterAxisSpacing?: number;

  style?: TextStyle;
  characters?: string;

  componentPropertyDefinitions?: Record<string, ComponentPropertyDefinition>;
  variantProperties?: Record<string, string>;

  width?: number;
  height?: number;
  x?: number;
  y?: number;
  opacity?: number;
  visible?: boolean;

  children?: FigmaNode[];
}

export interface FigmaVariable {
  id: string;
  name: string;
  variableCollectionId: string;
  resolvedType: "COLOR" | "FLOAT" | "STRING" | "BOOLEAN";
  valuesByMode: Record<string, unknown>;
}

export interface FigmaStyle {
  id: string;
  name: string;
  styleType: "FILL" | "TEXT" | "EFFECT" | "GRID";
  description?: string;
}

export interface FigmaComponentData {
  id: string;
  name: string;
  node: FigmaNode;
  variables: Record<string, FigmaVariable>;
  styles: Record<string, FigmaStyle>;
}
