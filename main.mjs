// --- MATRIX CALCULATOR JAVASCRIPT LOGIC ---

let rowsA = 2, colsA = 2;
let rowsB = 2, colsB = 2;

/**
 * Clears the result area and shows a message, scalar result, or an error.
 * @param {string} msg The message or error text.
 * @param {boolean} isError If true, styles as error.
 * @param {number|null} scalarValue If provided, displays as a large scalar result.
 */
function displayMessage(msg, isError = false, scalarValue = null) {
    const outputDiv = document.getElementById('result-output');
    const resultContent = document.getElementById('result-content');
    outputDiv.classList.toggle('error', isError);

    if (scalarValue !== null) {
        // Displaying scalar result prominently for non-matrix outputs
        resultContent.innerHTML = `
                    <p style="color: ${isError ? 'var(--color-error)' : 'var(--color-result-text)'};">${msg}</p>
                    <span class="scalar-result">${scalarValue.toFixed(6).replace(/\.0{6}$/, '')}</span>
                `;
    } else {
        resultContent.innerHTML = isError
            ? `<p style="color:var(--color-error); font-weight:700;">ERROR: ${msg}</p>`
            : `<p style="color:var(--color-text);">${msg}</p>`;
    }
}

/**
 * Sets new dimensions for matrices and redraws the input grids.
 */
function setDimensions(rA, cA, rB, cB) {
    rowsA = rA; colsA = cA;
    rowsB = rB; colsB = cB;
    document.getElementById('dimA').textContent = `${rA}x${cA}`;
    document.getElementById('dimB').textContent = `${rB}x${cB}`;
    createMatrixInput(rA, cA, 'matrixA-input');
    createMatrixInput(rB, cB, 'matrixB-input');
    displayMessage('Dimensions updated. Ready for next calculation.', false);
}

/**
 * Generates the input grid for a matrix.
 */
function createMatrixInput(rows, cols, containerId) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';
    container.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
            const input = document.createElement('input');
            input.type = 'number';
            // Initialize with identity matrix values for square matrices, 0 otherwise
            input.value = (rows === cols && i === j) ? 1 : 0;
            input.placeholder = `[${i + 1},${j + 1}]`;
            input.min = "-100";
            input.max = "100";
            container.appendChild(input);
        }
    }
}

/**
 * Reads matrix values from the input grid.
 * @returns {Array<Array<number>>|null} The matrix array or null on failure.
 */
function getMatrix(containerId, rows, cols) {
    const inputs = document.getElementById(containerId).querySelectorAll('input');
    const matrix = [];
    let k = 0;

    for (let i = 0; i < rows; i++) {
        matrix[i] = [];
        for (let j = 0; j < cols; j++) {
            const value = parseFloat(inputs[k++].value);
            if (isNaN(value)) {
                displayMessage("Input error: All matrix cells must be valid numbers.", true);
                return null;
            }
            matrix[i][j] = value;
        }
    }
    return matrix;
}

/**
 * Reads the scalar value from the input field.
 */
function getScalarValue() {
    const scalarInput = document.getElementById('scalarA');
    const value = parseFloat(scalarInput.value);
    if (isNaN(value)) {
        displayMessage("Input error: Scalar value must be a valid number.", true);
        return null;
    }
    return value;
}

/**
 * Reads the power value k from the input field.
 */
function getPowerValue() {
    const powerInput = document.getElementById('matrixPowerK');
    const value = parseInt(powerInput.value);
    if (isNaN(value) || !Number.isInteger(parseFloat(powerInput.value))) {
        displayMessage("Input error: Matrix Power (k) must be an integer.", true);
        return null;
    }
    return value;
}

/**
 * Renders the resulting matrix C in the output area, wrapped in brackets.
 */
function displayResult(matrix, title = "Result Matrix C") {
    const outputDiv = document.getElementById('result-output');
    const resultContent = document.getElementById('result-content');
    outputDiv.classList.remove('error');

    if (!matrix || matrix.length === 0) {
        displayMessage("Result matrix is empty.", true);
        return;
    }

    const rows = matrix.length;
    const cols = matrix[0].length;

    // 1. Create the container for the brackets
    const container = document.createElement('div');
    container.classList.add('result-grid-container');

    // 2. Create the inner grid
    const gridDiv = document.createElement('div');
    gridDiv.classList.add('result-grid');
    // Use max-content to ensure columns are only as wide as the widest cell content
    gridDiv.style.gridTemplateColumns = `repeat(${cols}, max-content)`;

    matrix.forEach(row => {
        row.forEach(val => {
            const span = document.createElement('span');
            // Format output to 6 decimal places if needed
            span.textContent = val.toFixed(6).replace(/\.0{6}$/, '');
            gridDiv.appendChild(span);
        });
    });

    container.appendChild(gridDiv);

    const dimensionMsg = `<p style="font-size: 0.9em; margin-bottom: 10px; color: var(--color-text);">Dimension: ${rows}x${cols}</p>`;
    outputDiv.querySelector('h3').textContent = title;
    // Clear previous content, add dimension message, and then the centered matrix
    resultContent.innerHTML = dimensionMsg;
    resultContent.appendChild(container);
}

// --- CORE MATRIX OPERATIONS (Reusable) ---

/**
 * Performs element-wise addition or subtraction (A + B or A - B).
 */
function matrixElementWiseOperation(A, B, operation) {
    if (A.length !== B.length || A[0].length !== B[0].length) {
        return "Matrices must have the same dimensions for element-wise addition or subtraction.";
    }
    const rows = A.length;
    const cols = A[0].length;
    const C = [];

    for (let i = 0; i < rows; i++) {
        C[i] = [];
        for (let j = 0; j < cols; j++) {
            if (operation === 'add') {
                C[i][j] = A[i][j] + B[i][j];
            } else if (operation === 'subtract') {
                C[i][j] = A[i][j] - B[i][j];
            }
        }
    }
    return C;
}

/**
 * Helper function to get the submatrix (minor) by excluding a row and column.
 */
function getSubmatrix(A, skipRow, skipCol) {
    return A.filter((_, i) => i !== skipRow)
        .map(row => row.filter((_, j) => j !== skipCol));
}

/**
 * Calculates the determinant of a matrix (2x2 or 3x3).
 */
function determinant(A) {
    const rows = A.length;
    const cols = A[0].length;
    if (rows !== cols) return "Matrix must be square to calculate the determinant.";
    if (rows === 1) return A[0][0];
    if (rows === 2) return A[0][0] * A[1][1] - A[0][1] * A[1][0];
    if (rows === 3) {
        const [a, b, c] = A[0];
        const [d, e, f] = A[1];
        const [g, h, i] = A[2];
        return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
    }
    return "Determinant calculation currently limited to 2x2 and 3x3 matrices.";
}

function adjugateMatrix(A) {
    const rows = A.length;
    const cols = A[0].length;
    if (rows !== cols) return "Matrix must be square to calculate the adjugate.";
    if (rows === 1) return [[1]];
    if (rows === 2) return [[A[1][1], -A[0][1]], [-A[1][0], A[0][0]]];

    if (rows === 3) {
        const C = [];
        for (let i = 0; i < rows; i++) {
            C[i] = [];
            for (let j = 0; j < cols; j++) {
                // Transpose logic: Calculate cofactor of A[j][i] and place it at C[i][j]
                const subT = getSubmatrix(A, j, i);
                const minorT = determinant(subT);
                const adjElement = minorT * ((j + i) % 2 === 0 ? 1 : -1);
                C[i][j] = adjElement;
            }
        }
        return C;
    }
    return "Adjugate calculation currently limited to 2x2 and 3x3 matrices.";
}

function invertMatrix(A) {
    const detA = determinant(A);
    if (typeof detA === 'string') return detA;
    if (Math.abs(detA) < 1e-9) return "Matrix is singular (Determinant is zero or near zero) and cannot be inverted.";

    const invDetA = 1 / detA;
    const adj = adjugateMatrix(A);
    if (typeof adj === 'string') return adj;

    const rows = A.length;
    const C = [];
    for (let i = 0; i < rows; i++) {
        C[i] = [];
        for (let j = 0; j < rows; j++) {
            C[i][j] = adj[i][j] * invDetA;
        }
    }
    return C;
}

function matrixMultiply(A, B) {
    if (A[0].length !== B.length) return "Matrix A columns must equal Matrix B rows for multiplication (A:mxn, B:nxp).";
    const C = [];
    const rowsA = A.length;
    const colsB = B[0].length;
    const colsA = A[0].length;

    for (let i = 0; i < rowsA; i++) {
        C[i] = [];
        for (let j = 0; j < colsB; j++) {
            let sum = 0;
            for (let k = 0; k < colsA; k++) {
                sum += A[i][k] * B[k][j];
            }
            C[i][j] = sum;
        }
    }
    return C;
}

// --- ADDITIONAL MATRIX OPERATIONS ---

function hadamardProduct(A, B) {
    if (rowsA !== rowsB || colsA !== colsB) {
        return "Matrices must have the same dimensions for Hadamard Product (A ⊙ B).";
    }
    const C = [];
    for (let i = 0; i < rowsA; i++) {
        C[i] = [];
        for (let j = 0; j < colsA; j++) {
            C[i][j] = A[i][j] * B[i][j];
        }
    }
    return C;
}

function kroneckerProduct(A, B) {
    const rowsA = A.length;
    const colsA = A[0].length;
    const rowsB = B.length;
    const colsB = B[0].length;

    const rowsC = rowsA * rowsB;
    const colsC = colsA * colsB;
    const C = [];

    for (let i = 0; i < rowsC; i++) {
        C[i] = [];
        for (let j = 0; j < colsC; j++) {
            // Determine which element a_ik of A multiplies B
            const a_i = Math.floor(i / rowsB);
            const a_k = Math.floor(j / colsB);
            const elementA = A[a_i][a_k];

            // Determine which element of B is being placed
            const b_r = i % rowsB;
            const b_c = j % colsB;
            const elementB = B[b_r][b_c];

            C[i][j] = elementA * elementB;
        }
    }
    return C;
}

function negateMatrix(A) {
    const rows = A.length;
    const cols = A[0].length;
    const C = [];
    for (let i = 0; i < rows; i++) {
        C[i] = [];
        for (let j = 0; j < cols; j++) {
            C[i][j] = -A[i][j];
        }
    }
    return C;
}

function createIdentityMatrix(n) {
    // This function is generally called based on the dimensions of A for simplicity
    const I = [];
    for (let i = 0; i < n; i++) {
        I[i] = [];
        for (let j = 0; j < n; j++) {
            I[i][j] = i === j ? 1 : 0;
        }
    }
    return I;
}

function extractDiagonalMatrix(A) {
    const rows = A.length;
    const cols = A[0].length;
    const C = [];
    for (let i = 0; i < rows; i++) {
        C[i] = [];
        for (let j = 0; j < cols; j++) {
            C[i][j] = i === j ? A[i][j] : 0;
        }
    }
    return C;
}

function lowerTriangularMatrix(A) {
    const rows = A.length;
    const cols = A[0].length;
    const C = [];
    for (let i = 0; i < rows; i++) {
        C[i] = [];
        for (let j = 0; j < cols; j++) {
            // Element is A[i][j] if row index i is >= col index j, otherwise 0
            C[i][j] = i >= j ? A[i][j] : 0;
        }
    }
    return C;
}

function frobeniusNorm(A) {
    let sumSq = 0;
    for (let i = 0; i < A.length; i++) {
        for (let j = 0; j < A[0].length; j++) {
            sumSq += A[i][j] * A[i][j];
        }
    }
    return Math.sqrt(sumSq);
}

function traceMatrix(A) {
    if (rowsA !== colsA) return "Matrix must be square to calculate the trace.";
    let trace = 0;
    for (let i = 0; i < rowsA; i++) {
        trace += A[i][i];
    }
    return trace;
}

function transposeMatrix(A) {
    const C = [];
    const rows = A.length;
    const cols = A[0].length;
    for (let j = 0; j < cols; j++) {
        C[j] = [];
        for (let i = 0; i < rows; i++) {
            C[j][i] = A[i][j];
        }
    }
    return C;
}

function scalarMultiplyMatrix(A, scalar) {
    const rows = A.length;
    const cols = A[0].length;
    const C = [];
    for (let i = 0; i < rows; i++) {
        C[i] = [];
        for (let j = 0; j < cols; j++) {
            C[i][j] = A[i][j] * scalar;
        }
    }
    return C;
}

function matrixPower(A, k) {
    const n = A.length;
    if (A[0].length !== n) return "Matrix must be square for matrix power calculation (A^k).";

    const localMultiply = (M1, M2) => {
        const size = M1.length;
        const M3 = [];
        for (let r = 0; r < size; r++) {
            M3[r] = [];
            for (let c = 0; c < size; c++) {
                let sum = 0;
                for (let l = 0; l < size; l++) {
                    sum += M1[r][l] * M2[l][c];
                }
                M3[r][c] = sum;
            }
        }
        return M3;
    };

    if (k === 0) return createIdentityMatrix(n);

    let baseMatrix = A;
    let absK = Math.abs(k);

    if (k < 0) {
        const invA = invertMatrix(A);
        if (typeof invA === 'string') return `Cannot calculate A^${k}. Matrix inverse failed: ${invA}`;
        baseMatrix = invA;
    }

    let result = baseMatrix;
    for (let i = 2; i <= absK; i++) {
        result = localMultiply(result, baseMatrix);
    }
    return result;
}

// --- MAIN CONTROL FUNCTION ---

function performOperation(operation) {
    const matrixA = getMatrix('matrixA-input', rowsA, colsA);
    if (!matrixA) return; // Input failed

    let matrixB = null;
    const needsB = ['add', 'subtract', 'multiply', 'hadamard', 'kronecker'].includes(operation);
    if (needsB) {
        matrixB = getMatrix('matrixB-input', rowsB, colsB);
        if (!matrixB) return; // Input failed
    }

    let result;
    let resultTitle = "Result Matrix C";

    switch (operation) {
        case 'add':
            result = matrixElementWiseOperation(matrixA, matrixB, 'add');
            resultTitle = "A + B";
            break;
        case 'subtract':
            result = matrixElementWiseOperation(matrixA, matrixB, 'subtract');
            resultTitle = "A - B";
            break;
        case 'multiply':
            result = matrixMultiply(matrixA, matrixB);
            resultTitle = "A * B";
            break;
        case 'transpose':
            result = transposeMatrix(matrixA);
            resultTitle = "A Transposed (Aᵀ)";
            break;
        case 'inverse':
            result = invertMatrix(matrixA);
            resultTitle = "A Inverse (A⁻¹)";
            break;
        case 'adjugate':
            result = adjugateMatrix(matrixA);
            resultTitle = "A Adjugate (adj(A))";
            break;
        case 'scalarMultiply':
            const scalar = getScalarValue();
            if (scalar === null) return;
            result = scalarMultiplyMatrix(matrixA, scalar);
            resultTitle = `Scalar (${scalar}) * A`;
            break;
        case 'matrixPower':
            const powerK = getPowerValue();
            if (powerK === null) return;
            result = matrixPower(matrixA, powerK);
            resultTitle = `Matrix Power (A^${powerK})`;
            break;
        case 'hadamard':
            result = hadamardProduct(matrixA, matrixB);
            resultTitle = "Hadamard Product (A ⊙ B)";
            break;
        case 'kronecker':
            result = kroneckerProduct(matrixA, matrixB);
            resultTitle = "Kronecker Product (A ⊗ B)";
            break;
        case 'negate':
            result = negateMatrix(matrixA);
            resultTitle = "Matrix Negation (-A)";
            break;
        case 'identity':
            result = createIdentityMatrix(rowsA);
            resultTitle = `Identity Matrix (I${rowsA})`;
            break;
        case 'diagonal':
            result = extractDiagonalMatrix(matrixA);
            resultTitle = "Diagonal Matrix from A";
            break;
        case 'lowerTriangular':
            result = lowerTriangularMatrix(matrixA);
            resultTitle = "Lower Triangular Matrix from A";
            break;

        // --- SCALAR RESULTS ---
        case 'determinant':
            result = determinant(matrixA);
            if (typeof result === 'number') {
                displayMessage('The Determinant $|A|$ is a scalar value (not a matrix):', false, result);
                return;
            }
            break;
        case 'trace':
            result = traceMatrix(matrixA);
            if (typeof result === 'number') {
                displayMessage('The Trace $\text{Tr}(A)$ is a scalar value (not a matrix):', false, result);
                return;
            }
            break;
        case 'frobeniusNorm':
            result = frobeniusNorm(matrixA);
            displayMessage('The Frobenius Norm $||A||_F$ is a scalar value (not a matrix):', false, result);
            return;

        default:
            result = "Unknown operation selected.";
    }

    // 3. Display Result (Only for matrix outputs)
    if (typeof result === 'string') {
        displayMessage(result, true);
    } else if (Array.isArray(result)) {
        displayResult(result, resultTitle);
    } else {
        displayMessage("Unknown calculation result type.", true);
    }
}

// --- INITIALIZATION ---
window.onload = () => {
    setDimensions(rowsA, colsA, rowsB, colsB);
};