import {getReferences} from './utils/index.js';

const MESSAGE_ID = 'no-for-loop-extra-variables';
const MESSAGE_ID_SUGGEST = 'simplify';

const messages = {
	[MESSAGE_ID]: 'Do not cache `{{arrayName}}.length` in a separate variable. Use `{{arrayName}}.length` directly or a `for…of` loop.',
	[MESSAGE_ID_SUGGEST]: 'Replace with `{{arrayName}}.length` directly.',
};

const isLiteralZero = node => node?.type === 'Literal' && node.value === 0;
const isLiteralOne = node => node?.type === 'Literal' && node.value === 1;

const getCachedArrayName = node => {
	if (
		node?.type === 'MemberExpression'
		&& !node.computed
		&& node.object.type === 'Identifier'
		&& node.property.type === 'Identifier'
		&& node.property.name === 'length'
	) {
		return node.object.name;
	}

	return false;
};

const isValidUpdate = (update, indexName) => {
	if (!update) {
		return false;
	}

	if (update.type === 'UpdateExpression') {
		return (
			update.operator === '++'
			&& update.argument.type === 'Identifier'
			&& update.argument.name === indexName
		);
	}

	if (update.type === 'AssignmentExpression') {
		return (
			update.operator === '+='
			&& update.left.type === 'Identifier'
			&& update.left.name === indexName
			&& isLiteralOne(update.right)
		);
	}

	return false;
};

const isValidTest = (test, indexName, lengthName) =>
	test?.type === 'BinaryExpression'
	&& test.operator === '<'
	&& test.left.type === 'Identifier'
	&& test.left.name === indexName
	&& test.right.type === 'Identifier'
	&& test.right.name === lengthName;

/** @param {import('eslint').Rule.RuleContext} context */
const create = context => {
	const {sourceCode} = context;

	context.on('ForStatement', forStatement => {
		const {init, test, update} = forStatement;
		if (!init || init.type !== 'VariableDeclaration') {
			return;
		}

		const {declarations} = init;
		if (declarations.length !== 2) {
			return;
		}

		const [indexDeclarator, lengthDeclarator] = declarations;

		if (
			indexDeclarator.id.type !== 'Identifier'
			|| !isLiteralZero(indexDeclarator.init)
		) {
			return;
		}

		const {name: indexName} = indexDeclarator.id;

		if (lengthDeclarator.id.type !== 'Identifier') {
			return;
		}

		const {name: lengthName} = lengthDeclarator.id;
		const arrayName = getCachedArrayName(lengthDeclarator.init);
		if (!arrayName) {
			return;
		}

		if (!isValidTest(test, indexName, lengthName)) {
			return;
		}

		if (!isValidUpdate(update, indexName)) {
			return;
		}

		const scope = sourceCode.getScope(forStatement);
		const lengthRefs = getReferences(scope, lengthName);
		const usedInBody = lengthRefs.length > 0;

		const removeLengthDeclarator = function * (fixer) {
			const commaToken = sourceCode.getTokenBefore(lengthDeclarator);
			if (commaToken?.value !== ',') {
				return;
			}

			const range = sourceCode.getRange(lengthDeclarator);
			yield fixer.removeRange([sourceCode.getRange(commaToken)[0], range[1]]);
			yield fixer.replaceText(test.right, `${arrayName}.length`);
		};

		return {
			node: lengthDeclarator,
			messageId: MESSAGE_ID,
			data: {arrayName, lengthName},
			fix: usedInBody ? undefined : removeLengthDeclarator,
			suggest: usedInBody
				? [{
					messageId: MESSAGE_ID_SUGGEST,
					data: {arrayName},
					fix: removeLengthDeclarator,
				}]
				: [],
		};
	});
};

/** @type {import('eslint').Rule.RuleModule} */
const config = {
	create,
	meta: {
		type: 'suggestion',
		docs: {
			description: 'Disallow caching `array.length` in a separate variable in `for` loop initialization.',
			recommended: true,
		},
		fixable: 'code',
		hasSuggestions: true,
		messages,
	},
};

export default config;
