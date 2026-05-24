import outdent from 'outdent';
import {getTester} from './utils/test.js';

const {test} = getTester(import.meta);

test.snapshot({
	valid: [
		// Normal for loop
		'for (let i = 0; i < arr.length; i++) { const el = arr[i]; console.log(el); }',
		// For...of
		'for (const el of arr) { console.log(el); }',
		// Two declarators but second is not X.length
		'for (let i = 0, j = 0; i < arr.length; i++) { console.log(arr[i], j); }',
		// Two declarators but first init is not 0
		'for (let i = 1, j = arr.length; i < j; i++) { console.log(arr[i]); }',
		// Three declarators
		'for (let i = 0, j = arr.length, k = 0; i < j; i++) { console.log(i); }',
		// Test is not `i < j`
		'for (let i = 0, j = arr.length; i <= j; i++) { console.log(arr[i]); }',
		// Test right is not the length variable
		'for (let i = 0, j = arr.length; i < 10; i++) { console.log(i); }',
		// Update is not `i++` or `i += 1`
		'for (let i = 0, j = arr.length; i < j; i += 2) { console.log(arr[i]); }',
		// No init declaration
		'for (; i < arr.length; i++) { console.log(arr[i]); }',
		// Single declarator
		'for (let i = 0; i < arr.length; i++) {}',
		// AssignmentExpression init (not VariableDeclaration)
		'for (i = 0, j = arr.length; i < j; i++) { console.log(arr[i]); }',
		// Index name mismatch in test
		'for (let x = 0, j = arr.length; y < j; y++) { console.log(arr[y]); }',
		// Not `.length` property
		'for (let i = 0, j = arr.size; i < j; i++) { console.log(arr[i]); }',
	],

	invalid: [
		// Basic case: cached length
		outdent`
			for (let i = 0, j = arr.length; i < j; i += 1) {
				const element = arr[i];
				console.log(element);
			}
		`,
		// Using `i++` instead of `i += 1`
		outdent`
			for (let i = 0, len = arr.length; i < len; i++) {
				console.log(arr[i]);
			}
		`,
		// Nested in function
		outdent`
			function foo() {
				for (let i = 0, l = items.length; i < l; i++) {
					console.log(items[i]);
				}
			}
		`,
		// Eslint-plugin-react pattern
		outdent`
			for (let i = 0, j = arr.length; i < j; i += 1) {
				const element = arr[i];
				console.log(element);
			}
		`,
		// Length variable used in body (should suggest, not autofix)
		outdent`
			for (let i = 0, len = arr.length; i < len; i++) {
				console.log(arr[i], len);
			}
		`,
	],
});
