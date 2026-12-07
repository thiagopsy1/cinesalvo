// Usa o CMake 3.31.6 do Android SDK no código nativo do app.
//
// O CMake padrão (3.22.1) traz o ninja 1.10, que não aceita caminhos com mais de
// 260 caracteres no Windows e faz o build do APK falhar. O 3.31.6 traz o ninja 1.12,
// que aceita (com caminhos longos habilitados no Windows).
// Instalação: sdkmanager --install "cmake;3.31.6"
const { withAppBuildGradle } = require('expo/config-plugins');

const CMAKE_VERSION = '3.31.6';
const MARKER = '// cinesalvo-cmake-version';

const withCmakeVersion = (config) =>
  withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes(MARKER)) {
      return cfg;
    }

    const androidBlock = /^android\s*\{\s*$/m;
    if (!androidBlock.test(gradle)) {
      throw new Error('withCmakeVersion: bloco android { não encontrado no build.gradle');
    }
    gradle = gradle.replace(
      androidBlock,
      (match) =>
        `${match}\n    ${MARKER}\n    externalNativeBuild {\n        cmake {\n            version "${CMAKE_VERSION}"\n        }\n    }\n`
    );

    cfg.modResults.contents = gradle;
    return cfg;
  });

module.exports = withCmakeVersion;
