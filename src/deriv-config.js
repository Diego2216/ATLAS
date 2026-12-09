'use strict';
// Market data only. Automatic reconnection never starts research.
globalThis.AtlasDerivConfig=Object.freeze({endpoint:'wss://api.derivws.com/trading/v1/options/ws/public',defaultSource:'public',staleMs:15000,watchdogMs:20000,pingMs:30000,pongTimeoutMs:12000,retryMs:Object.freeze([2000,4000,8000,16000,30000])});
