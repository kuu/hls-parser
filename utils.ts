type Options = {
  strictMode?: boolean,
  allowClosedCaptionsNone?: boolean,
  silent?: boolean
};

let options: Options = {};

function THROW(err: Error) {
  if (!options.strictMode) {
    if (!options.silent) {
      console.error(err.message);
    }
    return;
  }
  throw err;
}

function ASSERT(msg: string, ...options: boolean[]) {
  for (const [index, param] of options.entries()) {
    if (!param) {
      THROW(new Error(`${msg} : Failed at [${index}]`));
    }
  }
}

function CONDITIONALASSERT(...options) {
  for (const [index, [cond, param]] of options.entries()) {
    if (!cond) {
      continue;
    }
    if (!param) {
      THROW(new Error(`Conditional Assert : Failed at [${index}]`));
    }
  }
}

function PARAMCHECK(...options) {
  for (const [index, param] of options.entries()) {
    if (param === undefined) {
      THROW(new Error(`Param Check : Failed at [${index}]`));
    }
  }
}

function CONDITIONALPARAMCHECK(...options) {
  for (const [index, [cond, param]] of options.entries()) {
    if (!cond) {
      continue;
    }
    if (param === undefined) {
      THROW(new Error(`Conditional Param Check : Failed at [${index}]`));
    }
  }
}

function INVALIDPLAYLIST(msg: string) {
  THROW(new Error(`Invalid Playlist : ${msg}`));
}

function toNumber(str: string, radix = 10) {
  if (typeof str === 'number') {
    return str;
  }
  const num = radix === 10 ? Number.parseFloat(str) : Number.parseInt(str, radix);
  if (Number.isNaN(num)) {
    return 0;
  }
  return num;
}

function hexToByteSequence(str: string): Uint8Array {
  if (str.startsWith('0x') || str.startsWith('0X')) {
    str = str.slice(2);
  }
  if (str.length % 2 === 1) {
    // The leading zero was left out: 0xFFF is 0x0FFF
    str = `0${str}`;
  }
  const numArray = new Uint8Array(str.length / 2);
  for (let i = 0; i < str.length; i += 2) {
    numArray[i / 2] = Number.parseInt(str.slice(i, i + 2), 16);
  }
  return numArray;
}

function byteSequenceToHex(sequence: ArrayBuffer | Uint8Array | Record<string, number>, start = 0, end?: number) {
  // A playlist cloned through JSON turns a Uint8Array into a plain object
  // such as {0: 1, 1: 2}; accept that form as well as the original types.
  let bytes: ArrayLike<number>;
  if (sequence instanceof Uint8Array) {
    bytes = sequence;
  } else if (sequence instanceof ArrayBuffer) {
    bytes = new Uint8Array(sequence);
  } else {
    bytes = Object.keys(sequence)
      .sort((a, b) => Number(a) - Number(b))
      .map((key) => sequence[key]);
  }
  if (end === undefined) {
    end = bytes.length;
  }
  if (end <= start) {
    THROW(new Error(`end must be larger than start : start=${start}, end=${end}`));
  }
  const array: string[] = [];
  for (let i = start; i < end; i++) {
    array.push(`0${(bytes[i] & 0xFF).toString(16).toUpperCase()}`.slice(-2));
  }
  return `0x${array.join('')}`;
}

function tryCatch<T>(body: () => T, errorHandler: (err: unknown) => T): T {
  try {
    return body();
  } catch (err) {
    return errorHandler(err);
  }
}

function splitAt(str: string, delimiter: string, index = 0): [string] | [string, string] {
  let lastDelimiterPos = -1;
  for (let i = 0, j = 0; i < str.length; i++) {
    if (str[i] === delimiter) {
      if (j++ === index) {
        return [str.slice(0, i), str.slice(i + 1)];
      }
      lastDelimiterPos = i;
    }
  }
  if (lastDelimiterPos !== -1) {
    return [str.slice(0, lastDelimiterPos), str.slice(lastDelimiterPos + 1)];
  }
  return [str];
}

function trim(str: string | undefined, char = ' ') {
  if (!str) {
    return str;
  }
  str = str.trim();
  if (char === ' ') {
    return str;
  }
  if (str.startsWith(char)) {
    str = str.slice(1);
  }
  if (str.endsWith(char)) {
    str = str.slice(0, -1);
  }
  return str;
}

function splitByCommaWithPreservingQuotes(str: string) {
  const list: string[] = [];
  let start = 0;
  // The quote char that opened the current quoted string, or undefined when not in one.
  // Other quote chars inside a quoted string are plain text (e.g. NAME="Director's cut").
  let openQuote: string | undefined;
  for (let i = 0; i < str.length; i++) {
    const curr = str[i];
    if (openQuote) {
      if (curr === openQuote) {
        openQuote = undefined;
      }
      continue;
    }
    if (curr === ',') {
      list.push(str.slice(start, i).trim());
      start = i + 1;
      continue;
    }
    if (curr === '"' || curr === '\'') {
      openQuote = curr;
    }
  }
  list.push(str.slice(start).trim());
  return list;
}

function camelify(str: string) {
  const array: string[] = [];
  let nextUpper = false;
  for (const ch of str) {
    if (ch === '-' || ch === '_') {
      nextUpper = true;
      continue;
    }
    if (nextUpper) {
      array.push(ch.toUpperCase());
      nextUpper = false;
      continue;
    }
    array.push(ch.toLowerCase());
  }
  return array.join('');
}

function formatDate(date: Date | string) {
  // A playlist cloned through JSON turns Date objects into ISO strings.
  if (typeof date === 'string') {
    date = new Date(date);
  }
  const YYYY = date.getUTCFullYear();
  const MM = ('0' + (date.getUTCMonth() + 1)).slice(-2);
  const DD = ('0' + date.getUTCDate()).slice(-2);
  const hh = ('0' + date.getUTCHours()).slice(-2);
  const mm = ('0' + date.getUTCMinutes()).slice(-2);
  const ss = ('0' + date.getUTCSeconds()).slice(-2);
  const msc = ('00' + date.getUTCMilliseconds()).slice(-3);
  return `${YYYY}-${MM}-${DD}T${hh}:${mm}:${ss}.${msc}Z`;
}

function hasOwnProp(obj: object, propName: string): boolean {
  return Object.hasOwn(obj, propName);
}

function setOptions(newOptions: Partial<Options> = {}): void {
  options = Object.assign(options, newOptions);
}

function getOptions(): Options {
  return Object.assign({}, options);
}

export {
  THROW,
  ASSERT,
  CONDITIONALASSERT,
  PARAMCHECK,
  CONDITIONALPARAMCHECK,
  INVALIDPLAYLIST,
  toNumber,
  hexToByteSequence,
  byteSequenceToHex,
  tryCatch,
  splitAt,
  trim,
  splitByCommaWithPreservingQuotes,
  camelify,
  formatDate,
  hasOwnProp,
  setOptions,
  getOptions
};
