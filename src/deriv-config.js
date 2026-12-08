'use strict';
// Public market data only. No user token, app credential, account, or trading endpoint.
window.AtlasDerivConfig=Object.freeze({endpoint:'wss://api.derivws.com/trading/v1/options/ws/public',defaultSource:'public',staleMs:15000,watchdogMs:20000});