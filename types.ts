export interface AlchemyElement {
  id: string;
  name: string;
  emoji: string;
  description: string;
  isNew?: boolean; // Recently discovered
  parents?: [string, string]; // IDs of parents
}

export interface CombinationResult {
  success: boolean;
  element?: AlchemyElement;
  error?: string;
}

export interface InventoryState {
  discovered: AlchemyElement[];
}
