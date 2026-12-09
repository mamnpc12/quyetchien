
                (function() {
                    var nodeEnv = typeof require !== 'undefined' && typeof process !== 'undefined';
                    var __module = nodeEnv ? module : {exports:{}};
                    var __filename = 'preview-scripts/__qc_index__.js';
                    var __require = nodeEnv ? function (request) {
                        return cc.require(request);
                    } : function (request) {
                        return __quick_compile_project__.require(request, __filename);
                    };
                    function __define (exports, require, module) {
                        if (!nodeEnv) {__quick_compile_project__.registerModule(__filename, module);}
require('./assets/scripts/audio/WesternAudioSynth');
require('./assets/scripts/config/SlotConfig');
require('./assets/scripts/controller/SlotGameController');
require('./assets/scripts/core/WaysEvaluator');
require('./assets/scripts/pool/AssetRegistry');
require('./assets/scripts/pool/SymbolPool');
require('./assets/scripts/view/HexBoardView');
require('./assets/scripts/view/JackpotBar');
require('./assets/scripts/view/MultiplierWheel');
require('./assets/scripts/view/ReelColumn');
require('./assets/scripts/view/SymbolNode');
require('./assets/scripts/view/VfxManager');

                    }
                    if (nodeEnv) {
                        __define(__module.exports, __require, __module);
                    }
                    else {
                        __quick_compile_project__.registerModuleFunc(__filename, function () {
                            __define(__module.exports, __require, __module);
                        });
                    }
                })();