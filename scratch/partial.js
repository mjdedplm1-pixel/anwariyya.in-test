const fs = require('fs');
const path = require('path');

const newServerCode = `require('dotenv').config();
const express = require('express');
const cluster = require('cluster');
const os = require('os');
const zlib = require('zlib');