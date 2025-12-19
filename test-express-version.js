const express = require('express');
const packageJson = require('./node_modules/express/package.json');

console.log('Express imported successfully!');
console.log('Express version:', packageJson.version);