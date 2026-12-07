// Assina o APK de versão final com a chave do CineSalvo.
//
// A chave e a senha ficam em credentials/ (fora do git):
//   credentials/cinesalvo-release.keystore
//   credentials/keystore.properties  (storeFile, storePassword, keyAlias, keyPassword)
//
// Sem esses arquivos (por exemplo, para quem clonou o repositório), o build de
// versão final continua funcionando, assinado com a chave de depuração.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = '// cinesalvo-release-signing';

const RELEASE_SIGNING_CONFIG = `
        ${MARKER}
        release {
            def credentialsDir = new File(rootProject.projectDir, '../credentials')
            def propsFile = new File(credentialsDir, 'keystore.properties')
            if (propsFile.exists()) {
                def props = new Properties()
                propsFile.withInputStream { props.load(it) }
                storeFile new File(credentialsDir, props['storeFile'])
                storePassword props['storePassword']
                keyAlias props['keyAlias']
                keyPassword props['keyPassword']
            }
        }`;

const withReleaseSigning = (config) =>
  withAppBuildGradle(config, (cfg) => {
    let gradle = cfg.modResults.contents;
    if (gradle.includes(MARKER)) {
      return cfg;
    }

    const debugSigning = /signingConfigs\s*\{\s*debug\s*\{[^}]*\}/;
    if (!debugSigning.test(gradle)) {
      throw new Error('withReleaseSigning: bloco signingConfigs.debug não encontrado no build.gradle');
    }
    gradle = gradle.replace(debugSigning, (match) => `${match}${RELEASE_SIGNING_CONFIG}`);

    const releaseBuildType = /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/;
    if (!releaseBuildType.test(gradle)) {
      throw new Error('withReleaseSigning: buildTypes.release não encontrado no build.gradle');
    }
    gradle = gradle.replace(
      releaseBuildType,
      '$1signingConfig signingConfigs.release.storeFile ? signingConfigs.release : signingConfigs.debug'
    );

    cfg.modResults.contents = gradle;
    return cfg;
  });

module.exports = withReleaseSigning;
