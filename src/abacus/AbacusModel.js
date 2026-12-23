/**
 * Pure data model for a Soroban-style abacus (1 heaven bead = 5, 4 earth beads = 1 each).
 */
export class AbacusModel {
  constructor(columns = 3) {
    this.columns = columns;
    this.state = [];
    this.reset(columns);
  }

  reset(columns = this.columns) {
    this.columns = columns;
    this.state = Array.from({ length: columns }, () => ({
      heaven: false,
      earth: 0,
    }));
  }

  toggleHeaven(col) {
    if (col < 0 || col >= this.columns) return;
    this.state[col].heaven = !this.state[col].heaven;
  }

  clickEarth(col, beadIndex) {
    if (col < 0 || col >= this.columns || beadIndex < 0 || beadIndex > 3) return;
    const current = this.state[col].earth;
    if (beadIndex < current) {
      this.state[col].earth = beadIndex;
    } else {
      this.state[col].earth = beadIndex + 1;
    }
  }

  getColumnValue(col) {
    const c = this.state[col];
    return (c.heaven ? 5 : 0) + c.earth;
  }

  getTotalValue() {
    let total = 0;
    for (let i = 0; i < this.columns; i++) {
      const power = Math.pow(10, this.columns - 1 - i);
      total += this.getColumnValue(i) * power;
    }
    return total;
  }
}
