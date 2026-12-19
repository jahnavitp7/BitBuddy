export default [
  {
    id: 1,
    title: "Memory-mapped I/O",
    cards: [
      {
        q: "Explain: KBSR",
        a: "keyboard status",
      },
      {
        q: "Explain: KBDR",
        a: "keyboard data",
      },
      {
        q: "Explain: DSR",
        a: "display status",
      },
      {
        q: "Explain: DDR",
        a: "display data",
      },
      {
        q: "Explain: KBSR address",
        a: "xFE00",
      },
      {
        q: "Explain: KBDR address",
        a: "xFE02",
      },
      {
        q: "Explain: DSR address",
        a: "xFE04",
      },
      {
        q: "Explain: DDR address",
        a: "xFE06",
      },
      {
        q: "Explain: Ready bit",
        a: "bit 15",
      },
      {
        q: "Explain: Polling",
        a: "repeatedly checking status",
      },
      {
        q: "Explain: Keyboard read",
        a: "wait for ready then read KBDR",
      },
      {
        q: "Explain: Display output",
        a: "wait for ready then write DDR",
      },
      {
        q: "Explain: LDI",
        a: "load through an address stored in memory",
      },
      {
        q: "Explain: LEA",
        a: "load effective address",
      },
      {
        q: "Explain: Echo",
        a: "read a character then output it",
      },
    ],
  },
  {
    id: 2,
    title: "TRAPs and subroutines",
    cards: [
      {
        q: "Explain: TRAP",
        a: "invoke OS service",
      },
      {
        q: "Explain: Trap vector",
        a: "8-bit service index",
      },
      {
        q: "Explain: R7",
        a: "holds return address",
      },
      {
        q: "Explain: RET",
        a: "JMP R7",
      },
      {
        q: "Explain: JSR",
        a: "PC-relative subroutine call",
      },
      {
        q: "Explain: JSRR",
        a: "base-register subroutine call",
      },
      {
        q: "Explain: GETC",
        a: "read character without echo",
      },
      {
        q: "Explain: OUT",
        a: "print character in R0",
      },
      {
        q: "Explain: PUTS",
        a: "print zero-terminated string",
      },
      {
        q: "Explain: HALT",
        a: "stop execution",
      },
      {
        q: "Explain: Nested call",
        a: "save R7 before another call",
      },
      {
        q: "Explain: Register preservation",
        a: "save and restore needed registers",
      },
      {
        q: "Explain: Arguments",
        a: "values passed to routine",
      },
      {
        q: "Explain: Return value",
        a: "result passed back",
      },
      {
        q: "Explain: TRAP x23",
        a: "prompt and read character",
      },
    ],
  },
  {
    id: 3,
    title: "Stack operations",
    cards: [
      {
        q: "Explain: Stack",
        a: "LIFO collection",
      },
      {
        q: "Explain: Push",
        a: "add top item",
      },
      {
        q: "Explain: Pop",
        a: "remove top item",
      },
      {
        q: "Explain: Overflow",
        a: "push to full stack",
      },
      {
        q: "Explain: Underflow",
        a: "pop empty stack",
      },
      {
        q: "Explain: Stack pointer",
        a: "tracks top or next available slot by convention",
      },
      {
        q: "Explain: Empty stack",
        a: "no stored items",
      },
      {
        q: "Explain: Hardware stack",
        a: "dedicated storage",
      },
      {
        q: "Explain: Memory stack",
        a: "region of memory",
      },
      {
        q: "Explain: Downward growth",
        a: "addresses decrease on insertion",
      },
      {
        q: "Explain: Push check",
        a: "ensure space before storing",
      },
      {
        q: "Explain: Pop check",
        a: "ensure item exists",
      },
      {
        q: "Explain: Nested calls",
        a: "save return addresses on stack",
      },
      {
        q: "Explain: LIFO example",
        a: "push A then B then pop B",
      },
      {
        q: "Explain: Stack capacity",
        a: "number of available slots",
      },
    ],
  },
  {
    id: 4,
    title: "Stack programming",
    cards: [
      {
        q: "Explain: Palindrome",
        a: "reads same in both directions",
      },
      {
        q: "Explain: Balanced parentheses",
        a: "every opening has matching closing in correct order",
      },
      {
        q: "Explain: Opening parenthesis",
        a: "push",
      },
      {
        q: "Explain: Closing parenthesis",
        a: "pop matching opening",
      },
      {
        q: "Explain: Postfix",
        a: "operator follows operands",
      },
      {
        q: "Explain: Postfix operand",
        a: "push value",
      },
      {
        q: "Explain: Postfix operator",
        a: "pop operands then push result",
      },
      {
        q: "Explain: Subtraction order",
        a: "second popped minus first popped",
      },
      {
        q: "Explain: Postfix 2 3 +",
        a: "5",
      },
      {
        q: "Explain: Postfix 5 2 -",
        a: "3",
      },
      {
        q: "Explain: Postfix 2 3 + 4 *",
        a: "20",
      },
      {
        q: "Explain: Final postfix stack",
        a: "one result",
      },
      {
        q: "Explain: Unmatched opening",
        a: "stack nonempty at end",
      },
      {
        q: "Explain: Unmatched closing",
        a: "pop underflow",
      },
      {
        q: "Explain: Runtime stack",
        a: "stores active function frames",
      },
    ],
  },
  {
    id: 5,
    title: "C fundamentals",
    cards: [
      {
        q: "Explain: int",
        a: "integer type",
      },
      {
        q: "Explain: char",
        a: "character type",
      },
      {
        q: "Explain: float",
        a: "floating point type",
      },
      {
        q: "Explain: double",
        a: "higher precision floating point type",
      },
      {
        q: "Explain: main",
        a: "program entry function",
      },
      {
        q: "Explain: printf",
        a: "formatted output",
      },
      {
        q: "Explain: scanf",
        a: "formatted input",
      },
      {
        q: "Explain: Address operator",
        a: "&",
      },
      {
        q: "Explain: Local variable",
        a: "declared within block",
      },
      {
        q: "Explain: Global variable",
        a: "declared outside functions",
      },
      {
        q: "Explain: const",
        a: "prevents modification through that name",
      },
      {
        q: "Explain: static local",
        a: "retains value across calls",
      },
      {
        q: "Explain: Modulo",
        a: "remainder operator %",
      },
      {
        q: "Explain: Assignment",
        a: "=",
      },
      {
        q: "Explain: Equality comparison",
        a: "==",
      },
    ],
  },
  {
    id: 6,
    title: "Control structures",
    cards: [
      {
        q: "Explain: if",
        a: "conditional execution",
      },
      {
        q: "Explain: if else",
        a: "choose between alternatives",
      },
      {
        q: "Explain: switch",
        a: "select by integral expression",
      },
      {
        q: "Explain: break",
        a: "exit nearest loop or switch",
      },
      {
        q: "Explain: default",
        a: "fallback switch case",
      },
      {
        q: "Explain: while",
        a: "pre-test loop",
      },
      {
        q: "Explain: do while",
        a: "post-test loop",
      },
      {
        q: "Explain: for",
        a: "initialization condition update",
      },
      {
        q: "Explain: Nested loop",
        a: "loop inside loop",
      },
      {
        q: "Explain: continue",
        a: "skip remaining current iteration",
      },
      {
        q: "Explain: Logical AND",
        a: "&&",
      },
      {
        q: "Explain: Logical OR",
        a: "||",
      },
      {
        q: "Explain: Logical NOT",
        a: "!",
      },
      {
        q: "Explain: Prefix decrement",
        a: "decrement before value is used",
      },
      {
        q: "Explain: Postfix decrement",
        a: "use old value then decrement",
      },
    ],
  },
  {
    id: 7,
    title: "C functions",
    cards: [
      {
        q: "Explain: Function",
        a: "reusable named computation",
      },
      {
        q: "Explain: Parameter",
        a: "declared input",
      },
      {
        q: "Explain: Argument",
        a: "value supplied by caller",
      },
      {
        q: "Explain: Return type",
        a: "type of result",
      },
      {
        q: "Explain: void",
        a: "no returned value",
      },
      {
        q: "Explain: Prototype",
        a: "declares function interface",
      },
      {
        q: "Explain: Call by value",
        a: "copy argument value",
      },
      {
        q: "Explain: Activation record",
        a: "storage for one call",
      },
      {
        q: "Explain: Local variables",
        a: "stored for active invocation",
      },
      {
        q: "Explain: Return address",
        a: "where execution resumes",
      },
      {
        q: "Explain: Frame pointer",
        a: "stable frame reference",
      },
      {
        q: "Explain: Stack pointer",
        a: "tracks stack boundary",
      },
      {
        q: "Explain: Caller",
        a: "invokes function",
      },
      {
        q: "Explain: Callee",
        a: "invoked function",
      },
      {
        q: "Explain: Recursion",
        a: "separate frame per active call",
      },
    ],
  },
  {
    id: 8,
    title: "Runtime stack",
    cards: [
      {
        q: "Explain: Symbol table",
        a: "maps names to attributes and offsets",
      },
      {
        q: "Explain: Frame pointer",
        a: "reference for frame-relative access",
      },
      {
        q: "Explain: R5",
        a: "frame pointer in course convention",
      },
      {
        q: "Explain: R6",
        a: "stack pointer in course convention",
      },
      {
        q: "Explain: R7",
        a: "return address",
      },
      {
        q: "Explain: Caller setup",
        a: "push arguments",
      },
      {
        q: "Explain: Callee setup",
        a: "save bookkeeping and allocate locals",
      },
      {
        q: "Explain: Callee teardown",
        a: "remove locals and restore saved state",
      },
      {
        q: "Explain: Caller teardown",
        a: "remove arguments and retrieve result",
      },
      {
        q: "Explain: Return slot",
        a: "space for returned value",
      },
      {
        q: "Explain: Local offset",
        a: "position relative to frame pointer",
      },
      {
        q: "Explain: Argument offset",
        a: "position relative to frame pointer",
      },
      {
        q: "Explain: Swap by value",
        a: "does not modify caller variables",
      },
      {
        q: "Explain: Swap by address",
        a: "modify caller objects through pointers",
      },
      {
        q: "Explain: Nested frames",
        a: "one per active invocation",
      },
    ],
  },
  {
    id: 9,
    title: "Pointers and arrays",
    cards: [
      {
        q: "Explain: Pointer",
        a: "stores address",
      },
      {
        q: "Explain: Dereference",
        a: "*",
      },
      {
        q: "Explain: Address of",
        a: "&",
      },
      {
        q: "Explain: Array",
        a: "contiguous elements",
      },
      {
        q: "Explain: First index",
        a: "0",
      },
      {
        q: "Explain: a[4]",
        a: "fifth element",
      },
      {
        q: "Explain: Pointer increment",
        a: "advances by element size",
      },
      {
        q: "Explain: Null pointer",
        a: "points to no object",
      },
      {
        q: "Explain: Array argument",
        a: "typically converted to pointer",
      },
      {
        q: "Explain: Array length",
        a: "pass separately",
      },
      {
        q: "Explain: Pointer arithmetic",
        a: "within array or one past end",
      },
      {
        q: "Explain: One past end",
        a: "not dereferenceable",
      },
      {
        q: "Explain: Reverse array",
        a: "swap symmetric elements",
      },
      {
        q: "Explain: int *p",
        a: "pointer to int",
      },
      {
        q: "Explain: *p=3",
        a: "write 3 to pointed object",
      },
    ],
  },
  {
    id: 10,
    title: "Strings and matrices",
    cards: [
      {
        q: "Explain: C string",
        a: "null-terminated char sequence",
      },
      {
        q: "Explain: Terminator",
        a: "\\0",
      },
      {
        q: "Explain: strlen",
        a: "length excluding terminator",
      },
      {
        q: "Explain: String literal",
        a: "character sequence with terminator",
      },
      {
        q: "Explain: Double pointer",
        a: "pointer to pointer",
      },
      {
        q: "Explain: int **p",
        a: "pointer to int pointer",
      },
      {
        q: "Explain: Row-major",
        a: "rows stored consecutively",
      },
      {
        q: "Explain: Matrix element offset",
        a: "i*N+j",
      },
      {
        q: "Explain: 2D array parameter",
        a: "column extent needed",
      },
      {
        q: "Explain: Row exchange",
        a: "swap corresponding columns",
      },
      {
        q: "Explain: String buffer",
        a: "needs room for terminator",
      },
      {
        q: "Explain: scanf %s",
        a: "reads whitespace-delimited string",
      },
      {
        q: "Explain: printf %s",
        a: "prints string",
      },
      {
        q: "Explain: Array of pointers",
        a: "each element is pointer",
      },
      {
        q: "Explain: Pointer to array",
        a: "points to whole array",
      },
    ],
  },
  {
    id: 11,
    title: "Searching and sorting",
    cards: [
      {
        q: "Explain: Linear search",
        a: "inspect elements sequentially",
      },
      {
        q: "Explain: Binary search",
        a: "halve sorted search range",
      },
      {
        q: "Explain: Binary search prerequisite",
        a: "sorted data",
      },
      {
        q: "Explain: Bubble sort",
        a: "swap adjacent out-of-order elements",
      },
      {
        q: "Explain: Insertion sort",
        a: "insert next item into sorted prefix",
      },
      {
        q: "Explain: Quick sort",
        a: "partition around pivot",
      },
      {
        q: "Explain: Transpose",
        a: "swap row and column indices",
      },
      {
        q: "Explain: Transpose dimensions",
        a: "M by N becomes N by M",
      },
      {
        q: "Explain: Pointer array",
        a: "int *a[N]",
      },
      {
        q: "Explain: Pointer to array",
        a: "int (*p)[N]",
      },
      {
        q: "Explain: Binary search midpoint",
        a: "low+(high-low)/2",
      },
      {
        q: "Explain: Bubble pass",
        a: "moves largest remaining item toward end",
      },
      {
        q: "Explain: Insertion shift",
        a: "move larger elements right",
      },
      {
        q: "Explain: Pivot",
        a: "partition reference value",
      },
      {
        q: "Explain: Search failure",
        a: "empty remaining range",
      },
    ],
  },
  {
    id: 12,
    title: "Recursion and sorting",
    cards: [
      {
        q: "Explain: Base case",
        a: "terminates recursion",
      },
      {
        q: "Explain: Recursive case",
        a: "reduces problem",
      },
      {
        q: "Explain: Fibonacci recurrence",
        a: "F(n-1)+F(n-2)",
      },
      {
        q: "Explain: Memoization",
        a: "store previously computed results",
      },
      {
        q: "Explain: Recursive binary search",
        a: "recurse into one half",
      },
      {
        q: "Explain: Quicksort partition",
        a: "separate values around pivot",
      },
      {
        q: "Explain: Quicksort base case",
        a: "range size at most one",
      },
      {
        q: "Explain: Call overhead",
        a: "stack frames and calls",
      },
      {
        q: "Explain: Binary search complexity",
        a: "O(log n)",
      },
      {
        q: "Explain: Linear search complexity",
        a: "O(n)",
      },
      {
        q: "Explain: Insertion sort worst case",
        a: "O(n squared)",
      },
      {
        q: "Explain: Quicksort worst case",
        a: "O(n squared)",
      },
      {
        q: "Explain: Quicksort typical case",
        a: "O(n log n)",
      },
      {
        q: "Explain: Sorted prefix",
        a: "already ordered part",
      },
      {
        q: "Explain: Termination",
        a: "recursive calls approach base case",
      },
    ],
  },
  {
    id: 13,
    title: "Backtracking",
    cards: [
      {
        q: "Explain: Backtracking",
        a: "undo choice and try another",
      },
      {
        q: "Explain: N-queen goal",
        a: "place N nonattacking queens",
      },
      {
        q: "Explain: Row recursion",
        a: "place one queen per row",
      },
      {
        q: "Explain: Column conflict",
        a: "same column",
      },
      {
        q: "Explain: Diagonal conflict",
        a: "equal absolute row and column differences",
      },
      {
        q: "Explain: Safe choice",
        a: "no conflict with placed queens",
      },
      {
        q: "Explain: Base case",
        a: "all rows placed",
      },
      {
        q: "Explain: Failed row",
        a: "return to previous row",
      },
      {
        q: "Explain: Undo",
        a: "remove previously placed queen",
      },
      {
        q: "Explain: Search tree",
        a: "choices form branches",
      },
      {
        q: "Explain: Pruning",
        a: "skip invalid choices",
      },
      {
        q: "Explain: Board state",
        a: "tracks placements",
      },
      {
        q: "Explain: Candidate loop",
        a: "try available columns",
      },
      {
        q: "Explain: Success propagation",
        a: "return success to caller",
      },
      {
        q: "Explain: All solutions",
        a: "continue exploring after success",
      },
    ],
  },
  {
    id: 14,
    title: "File I/O",
    cards: [
      {
        q: "Explain: Stream",
        a: "sequence of input or output data",
      },
      {
        q: "Explain: stdin",
        a: "standard input",
      },
      {
        q: "Explain: stdout",
        a: "standard output",
      },
      {
        q: "Explain: stderr",
        a: "standard error",
      },
      {
        q: "Explain: Buffer",
        a: "temporary data storage",
      },
      {
        q: "Explain: FILE*",
        a: "stream handle",
      },
      {
        q: "Explain: fopen",
        a: "open file",
      },
      {
        q: "Explain: fclose",
        a: "close file",
      },
      {
        q: "Explain: fgetc",
        a: "read character or EOF",
      },
      {
        q: "Explain: fputc",
        a: "write character",
      },
      {
        q: "Explain: fscanf",
        a: "formatted file input",
      },
      {
        q: "Explain: fprintf",
        a: "formatted file output",
      },
      {
        q: "Explain: Read mode",
        a: "r",
      },
      {
        q: "Explain: Write mode",
        a: "w",
      },
      {
        q: "Explain: EOF",
        a: "end-of-file indicator",
      },
    ],
  },
  {
    id: 15,
    title: "User-defined types",
    cards: [
      {
        q: "Explain: enum",
        a: "named integral constants",
      },
      {
        q: "Explain: Default enum start",
        a: "0",
      },
      {
        q: "Explain: struct",
        a: "group named members",
      },
      {
        q: "Explain: union",
        a: "members share storage",
      },
      {
        q: "Explain: typedef",
        a: "type alias",
      },
      {
        q: "Explain: Dot operator",
        a: "access member of object",
      },
      {
        q: "Explain: Arrow operator",
        a: "access member through pointer",
      },
      {
        q: "Explain: Padding",
        a: "alignment space",
      },
      {
        q: "Explain: sizeof",
        a: "object size in bytes",
      },
      {
        q: "Explain: Struct array",
        a: "contiguous struct objects",
      },
      {
        q: "Explain: Nested struct",
        a: "struct member is another struct",
      },
      {
        q: "Explain: Struct by value",
        a: "copy object",
      },
      {
        q: "Explain: Struct by pointer",
        a: "access original object",
      },
      {
        q: "Explain: Union size",
        a: "enough for largest member plus alignment",
      },
      {
        q: "Explain: Enumeration explicit value",
        a: "sets constant value",
      },
    ],
  },
  {
    id: 16,
    title: "Dynamic memory",
    cards: [
      {
        q: "Explain: malloc",
        a: "allocate uninitialized storage",
      },
      {
        q: "Explain: calloc",
        a: "allocate zero-initialized storage",
      },
      {
        q: "Explain: realloc",
        a: "resize allocation",
      },
      {
        q: "Explain: free",
        a: "release allocation",
      },
      {
        q: "Explain: Heap",
        a: "dynamic allocation region",
      },
      {
        q: "Explain: Allocation failure",
        a: "null pointer",
      },
      {
        q: "Explain: Memory leak",
        a: "allocated memory no longer reachable",
      },
      {
        q: "Explain: Dangling pointer",
        a: "pointer to released storage",
      },
      {
        q: "Explain: Double free",
        a: "free same allocation twice",
      },
      {
        q: "Explain: sizeof",
        a: "compute allocation element size",
      },
      {
        q: "Explain: malloc array",
        a: "n times sizeof element",
      },
      {
        q: "Explain: realloc success",
        a: "may move block",
      },
      {
        q: "Explain: realloc failure",
        a: "original allocation remains valid for nonzero size",
      },
      {
        q: "Explain: Lifetime",
        a: "until freed",
      },
      {
        q: "Explain: Ownership",
        a: "responsibility for releasing allocation",
      },
    ],
  },
  {
    id: 17,
    title: "Linked lists",
    cards: [
      {
        q: "Explain: Node",
        a: "data plus link",
      },
      {
        q: "Explain: Head",
        a: "first node",
      },
      {
        q: "Explain: Tail",
        a: "last node",
      },
      {
        q: "Explain: Tail next",
        a: "NULL",
      },
      {
        q: "Explain: Traversal",
        a: "follow next pointers",
      },
      {
        q: "Explain: Insertion",
        a: "adjust links to include new node",
      },
      {
        q: "Explain: Deletion",
        a: "unlink then free node",
      },
      {
        q: "Explain: Sorted list",
        a: "maintains key order",
      },
      {
        q: "Explain: Empty list",
        a: "head NULL",
      },
      {
        q: "Explain: Array access",
        a: "direct indexing",
      },
      {
        q: "Explain: List access",
        a: "sequential traversal",
      },
      {
        q: "Explain: Head insertion",
        a: "update head",
      },
      {
        q: "Explain: Search",
        a: "compare keys during traversal",
      },
      {
        q: "Explain: Node allocation",
        a: "malloc sizeof node",
      },
      {
        q: "Explain: Predecessor",
        a: "node before target",
      },
    ],
  },
  {
    id: 18,
    title: "Linked list applications",
    cards: [
      {
        q: "Explain: Double pointer",
        a: "allows function to update caller pointer",
      },
      {
        q: "Explain: Doubly linked node",
        a: "next and previous links",
      },
      {
        q: "Explain: Stack order",
        a: "LIFO",
      },
      {
        q: "Explain: Queue order",
        a: "FIFO",
      },
      {
        q: "Explain: Stack push",
        a: "insert at head",
      },
      {
        q: "Explain: Stack pop",
        a: "remove head",
      },
      {
        q: "Explain: Queue enqueue",
        a: "add at tail",
      },
      {
        q: "Explain: Queue dequeue",
        a: "remove head",
      },
      {
        q: "Explain: Empty queue",
        a: "head and tail NULL",
      },
      {
        q: "Explain: Single node removal",
        a: "update both ends",
      },
      {
        q: "Explain: Doubly linked deletion",
        a: "update neighbors",
      },
      {
        q: "Explain: Singly linked traversal",
        a: "follow next",
      },
      {
        q: "Explain: Head update",
        a: "write through pointer to head",
      },
      {
        q: "Explain: Tail pointer",
        a: "efficient enqueue",
      },
      {
        q: "Explain: Underflow",
        a: "remove from empty structure",
      },
    ],
  },
  {
    id: 19,
    title: "C to LC-3 linked lists",
    cards: [
      {
        q: "Explain: Recursive print base case",
        a: "head NULL",
      },
      {
        q: "Explain: Recursive print step",
        a: "print data then call with next",
      },
      {
        q: "Explain: Node field offset",
        a: "position within node",
      },
      {
        q: "Explain: LDR",
        a: "load base plus offset",
      },
      {
        q: "Explain: STR",
        a: "store base plus offset",
      },
      {
        q: "Explain: R5",
        a: "frame pointer",
      },
      {
        q: "Explain: R6",
        a: "stack pointer",
      },
      {
        q: "Explain: R7",
        a: "return address",
      },
      {
        q: "Explain: Caller setup",
        a: "push argument",
      },
      {
        q: "Explain: Callee setup",
        a: "save frame and return address",
      },
      {
        q: "Explain: Recursive argument",
        a: "head next",
      },
      {
        q: "Explain: Return",
        a: "restore caller state",
      },
      {
        q: "Explain: Pointer test",
        a: "compare against zero",
      },
      {
        q: "Explain: TRAP OUT",
        a: "print character in R0",
      },
      {
        q: "Explain: Frame isolation",
        a: "each recursive call has its own frame",
      },
    ],
  },
  {
    id: 20,
    title: "C++ classes",
    cards: [
      {
        q: "Explain: Class",
        a: "data and member functions",
      },
      {
        q: "Explain: Encapsulation",
        a: "control access to representation",
      },
      {
        q: "Explain: public",
        a: "accessible interface",
      },
      {
        q: "Explain: private",
        a: "restricted member access",
      },
      {
        q: "Explain: Constructor",
        a: "initialize object",
      },
      {
        q: "Explain: Default constructor",
        a: "callable without arguments",
      },
      {
        q: "Explain: Destructor",
        a: "cleanup at lifetime end",
      },
      {
        q: "Explain: Object",
        a: "instance of class",
      },
      {
        q: "Explain: new",
        a: "allocate and construct",
      },
      {
        q: "Explain: delete",
        a: "destroy and release",
      },
      {
        q: "Explain: cout",
        a: "standard output stream",
      },
      {
        q: "Explain: cin",
        a: "standard input stream",
      },
      {
        q: "Explain: Function overloading",
        a: "same name different parameter lists",
      },
      {
        q: "Explain: Operator overloading",
        a: "define operator behavior for class",
      },
      {
        q: "Explain: Member access",
        a: "dot or arrow depending on object or pointer",
      },
    ],
  },
  {
    id: 21,
    title: "Inheritance and polymorphism",
    cards: [
      {
        q: "Explain: Reference",
        a: "alias to existing object",
      },
      {
        q: "Explain: Pass by reference",
        a: "parameter aliases caller object",
      },
      {
        q: "Explain: Base class",
        a: "inherited class",
      },
      {
        q: "Explain: Derived class",
        a: "extends base",
      },
      {
        q: "Explain: Public inheritance",
        a: "is-a relationship",
      },
      {
        q: "Explain: Polymorphism",
        a: "interface with differing implementations",
      },
      {
        q: "Explain: Virtual function",
        a: "dynamic dispatch",
      },
      {
        q: "Explain: Declared type",
        a: "static type of expression",
      },
      {
        q: "Explain: Actual type",
        a: "runtime object type",
      },
      {
        q: "Explain: Override",
        a: "derived implementation of virtual function",
      },
      {
        q: "Explain: Pure virtual",
        a: "=0 declaration",
      },
      {
        q: "Explain: Abstract class",
        a: "cannot instantiate directly",
      },
      {
        q: "Explain: Vtable",
        a: "typical virtual dispatch implementation",
      },
      {
        q: "Explain: Base pointer",
        a: "can refer to derived object",
      },
      {
        q: "Explain: Virtual destructor",
        a: "enables correct deletion through base pointer",
      },
    ],
  },
  {
    id: 22,
    title: "Templates and STL",
    cards: [
      {
        q: "Explain: Rule of Three",
        a: "destructor copy constructor copy assignment",
      },
      {
        q: "Explain: Shallow copy",
        a: "copies pointer value",
      },
      {
        q: "Explain: Deep copy",
        a: "copies owned data",
      },
      {
        q: "Explain: Copy constructor",
        a: "initialize from existing object",
      },
      {
        q: "Explain: Copy assignment",
        a: "replace existing object state",
      },
      {
        q: "Explain: Template",
        a: "parameterized code",
      },
      {
        q: "Explain: Function template",
        a: "generic function",
      },
      {
        q: "Explain: Class template",
        a: "generic class",
      },
      {
        q: "Explain: Friend",
        a: "granted access to private members",
      },
      {
        q: "Explain: vector",
        a: "dynamic sequence container",
      },
      {
        q: "Explain: list",
        a: "linked sequence container",
      },
      {
        q: "Explain: Iterator",
        a: "position abstraction",
      },
      {
        q: "Explain: begin",
        a: "first element iterator",
      },
      {
        q: "Explain: end",
        a: "past-the-end iterator",
      },
      {
        q: "Explain: Dereference iterator",
        a: "access current element",
      },
    ],
  },
  {
    id: 23,
    title: "Trees",
    cards: [
      {
        q: "Explain: Root",
        a: "node with no parent",
      },
      {
        q: "Explain: Leaf",
        a: "node with no children",
      },
      {
        q: "Explain: Internal node",
        a: "node with children",
      },
      {
        q: "Explain: Edge",
        a: "connection between nodes",
      },
      {
        q: "Explain: Depth",
        a: "distance from root",
      },
      {
        q: "Explain: Height",
        a: "longest downward path",
      },
      {
        q: "Explain: Binary tree",
        a: "at most two children per node",
      },
      {
        q: "Explain: BST",
        a: "left smaller right larger under distinct-key convention",
      },
      {
        q: "Explain: BFS",
        a: "level order",
      },
      {
        q: "Explain: DFS",
        a: "depth-first traversal",
      },
      {
        q: "Explain: Preorder",
        a: "root left right",
      },
      {
        q: "Explain: Inorder",
        a: "left root right",
      },
      {
        q: "Explain: Postorder",
        a: "left right root",
      },
      {
        q: "Explain: BST minimum",
        a: "follow left links",
      },
      {
        q: "Explain: BST search",
        a: "choose subtree by key comparison",
      },
    ],
  },
  {
    id: 24,
    title: "C++ tree examples",
    cards: [
      {
        q: "Explain: BST insertion",
        a: "descend by comparisons to empty link",
      },
      {
        q: "Explain: BST search",
        a: "compare target to current key",
      },
      {
        q: "Explain: Leaf count",
        a: "sum leaf counts of subtrees",
      },
      {
        q: "Explain: Empty subtree",
        a: "no nodes",
      },
      {
        q: "Explain: Recursive traversal",
        a: "visit subtrees with base case",
      },
      {
        q: "Explain: Inorder BST",
        a: "sorted keys",
      },
      {
        q: "Explain: Tree node",
        a: "stores key and child links",
      },
      {
        q: "Explain: Root pointer",
        a: "entry to tree",
      },
      {
        q: "Explain: Height recurrence",
        a: "one plus maximum subtree height",
      },
      {
        q: "Explain: Leaf test",
        a: "both children null",
      },
      {
        q: "Explain: Destructor traversal",
        a: "free children before parent",
      },
      {
        q: "Explain: Duplicate policy",
        a: "must be defined",
      },
      {
        q: "Explain: Skewed tree",
        a: "resembles linked list",
      },
      {
        q: "Explain: Balanced tree",
        a: "keeps height small",
      },
      {
        q: "Explain: Search cost",
        a: "proportional to height",
      },
    ],
  },
  {
    id: 25,
    title: "Interrupts and exceptions",
    cards: [
      {
        q: "Explain: Polling",
        a: "software repeatedly checks status",
      },
      {
        q: "Explain: Interrupt",
        a: "device requests processor attention",
      },
      {
        q: "Explain: IE bit",
        a: "interrupt enable",
      },
      {
        q: "Explain: Ready bit",
        a: "device ready",
      },
      {
        q: "Explain: Interrupt service routine",
        a: "handles event",
      },
      {
        q: "Explain: Priority",
        a: "determines which request can interrupt",
      },
      {
        q: "Explain: PSR",
        a: "processor status register",
      },
      {
        q: "Explain: Supervisor stack",
        a: "privileged stack",
      },
      {
        q: "Explain: RTI",
        a: "return from interrupt",
      },
      {
        q: "Explain: Saved PC",
        a: "resume address",
      },
      {
        q: "Explain: Saved PSR",
        a: "restore processor state",
      },
      {
        q: "Explain: Nested interrupt",
        a: "higher priority interrupts handler",
      },
      {
        q: "Explain: Exception",
        a: "internal processor event",
      },
      {
        q: "Explain: Privilege mode",
        a: "user or supervisor",
      },
      {
        q: "Explain: Interrupt vector",
        a: "selects handler",
      },
    ],
  },
  {
    id: 26,
    title: "Course review",
    cards: [
      {
        q: "Explain: LC-3 register width",
        a: "16 bits",
      },
      {
        q: "Explain: Stack order",
        a: "LIFO",
      },
      {
        q: "Explain: C pointer",
        a: "address",
      },
      {
        q: "Explain: Recursion base case",
        a: "terminates",
      },
      {
        q: "Explain: Struct",
        a: "group members",
      },
      {
        q: "Explain: malloc",
        a: "allocate storage",
      },
      {
        q: "Explain: Linked list",
        a: "linked nodes",
      },
      {
        q: "Explain: Virtual function",
        a: "dynamic dispatch",
      },
      {
        q: "Explain: Template",
        a: "generic code",
      },
      {
        q: "Explain: BST inorder",
        a: "sorted keys",
      },
    ],
  },
  {
    id: 27,
    title: "Problem-solving review",
    cards: [
      {
        q: "Explain: Merge sorted lists",
        a: "choose smaller head repeatedly",
      },
      {
        q: "Explain: Merge base case",
        a: "one list empty",
      },
      {
        q: "Explain: Path sum",
        a: "subtract node value along path",
      },
      {
        q: "Explain: Path sum success",
        a: "leaf with remaining target zero after subtraction",
      },
      {
        q: "Explain: BST minimum",
        a: "follow left links",
      },
      {
        q: "Explain: Recursive frame",
        a: "stores call state",
      },
      {
        q: "Explain: R7",
        a: "return address",
      },
      {
        q: "Explain: R6",
        a: "stack pointer",
      },
      {
        q: "Explain: R5",
        a: "frame pointer",
      },
      {
        q: "Explain: LDR",
        a: "base plus offset load",
      },
    ],
  },
];
