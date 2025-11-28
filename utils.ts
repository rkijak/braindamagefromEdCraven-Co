
export const KENO_40_PAYTABLE: Record<number, Record<number, number>> = {
  1: { 1: 3.0 },
  2: { 2: 12.0 },
  3: { 2: 1.0, 3: 40.0 },
  4: { 2: 1.0, 3: 4.0, 4: 100.0 },
  5: { 3: 2.0, 4: 15.0, 5: 400.0 },
  6: { 3: 1.0, 4: 5.0, 5: 75.0, 6: 1500.0 },
  7: { 3: 1.0, 4: 4.0, 5: 25.0, 6: 300.0, 7: 4000.0 },
  8: { 4: 2.0, 5: 10.0, 6: 50.0, 7: 1000.0, 8: 25000.0 },
  9: { 4: 1.0, 5: 5.0, 6: 35.0, 7: 250.0, 8: 3000.0, 9: 40000.0 },
  10: { 5: 2.0, 6: 10.0, 7: 60.0, 8: 300.0, 9: 2000.0, 10: 100000.0 }
};

export const KENO_60_PAYTABLE: Record<number, Record<number, number>> = {
  1: { 1: 2.0 },
  2: { 2: 10.0 },
  3: { 2: 1.0, 3: 25.0 },
  4: { 2: 1.0, 3: 3.0, 4: 80.0 },
  5: { 3: 2.0, 4: 10.0, 5: 300.0 },
  6: { 3: 1.0, 4: 4.0, 5: 50.0, 6: 1000.0 },
  7: { 4: 2.0, 5: 20.0, 6: 200.0, 7: 3000.0 },
  8: { 4: 1.0, 5: 10.0, 6: 100.0, 7: 1500.0, 8: 15000.0 },
  9: { 5: 5.0, 6: 25.0, 7: 200.0, 8: 2000.0, 9: 25000.0 },
  10: { 5: 2.0, 6: 15.0, 7: 100.0, 8: 1000.0, 9: 5000.0, 10: 50000.0 }
};

// Export for backward compatibility if needed, though mostly using VARIANTS now
export const KENO_PAYTABLE = KENO_40_PAYTABLE;

export interface KenoVariantConfig {
  id: string;
  name: string;
  maxNum: number;
  drawCount: number;
  paytable: Record<number, Record<number, number>>;
}

export const KENO_VARIANTS: Record<string, KenoVariantConfig> = {
  'keno_40': {
    id: 'keno_40',
    name: 'Classic 40',
    maxNum: 40,
    drawCount: 10,
    paytable: KENO_40_PAYTABLE
  },
  'keno_60': {
    id: 'keno_60',
    name: 'Big Board 60',
    maxNum: 60,
    drawCount: 15,
    paytable: KENO_60_PAYTABLE
  }
};

export async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function generateServerSeed(): Promise<string> {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function generateKenoNumbers(serverSeed: string, clientSeed: string, nonce: number, maxNum: number = 40, count: number = 10): Promise<number[]> {
    const numbers: number[] = [];
    let counter = 0;
    
    // We need 'count' distinct numbers between 1-maxNum
    while (numbers.length < count) {
        const input = `${serverSeed}:${clientSeed}:${nonce}:${counter}`;
        const hash = await sha256(input);
        
        // Extract numbers from hash (hex pairs)
        // 32 bytes (64 hex chars) allows for 32 potential numbers per hash
        for (let i = 0; i < hash.length; i += 2) {
             if (numbers.length >= count) break;
             const segment = hash.substring(i, i + 2);
             const val = parseInt(segment, 16);
             // Use modulo maxNum + 1 to get 1-maxNum range
             const num = (val % maxNum) + 1;
             
             if (!numbers.includes(num)) {
                 numbers.push(num);
             }
        }
        counter++;
    }
    return numbers.sort((a, b) => a - b);
}
