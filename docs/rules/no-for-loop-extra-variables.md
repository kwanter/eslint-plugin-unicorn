# Disallow caching `array.length` in a separate variable in `for` loop initialization (`no-for-loop-extra-variables`)

💡 This rule is auto-fixable.

<!-- end auto-generated rule header -->

🔧 This rule is automatically fixable by the [`--fix` ESLint option](https://eslint.org/docs/latest/use/command-line-interface#--fix).

<!-- options -->

🚫 The `no-for-loop-extra-variables` rule has no options.

## Rule details

This rule disallows caching `array.length` in a separate variable in `for` loop initialization, a pattern commonly used as a micro-optimization.

### Why?

Caching `array.length` in a separate variable (like `for (let i = 0, j = arr.length; i < j; i++)`) is an outdated micro-optimization that makes code harder to read. Modern JavaScript engines optimize `arr.length` access well enough that this pattern provides negligible benefit.

Instead, use `arr.length` directly or prefer a `for…of` loop.

## Examples

### Fail

```js
for (let i = 0, j = arr.length; i < j; i += 1) {
	const element = arr[i];
	console.log(element);
}
```

```js
for (let i = 0, len = arr.length; i < len; i++) {
	console.log(arr[i]);
}
```

### Pass

```js
for (let i = 0; i < arr.length; i += 1) {
	const element = arr[i];
	console.log(element);
}
```

```js
for (const element of arr) {
	console.log(element);
}
```
