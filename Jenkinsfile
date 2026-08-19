// Jenkinsfile — AURA Task CI/CD Pipeline
// Expo React Native uygulaması için tam işlevli pipeline

pipeline {
    agent any

    // ─── Ortam değişkenleri ───────────────────────────────────
    environment {
        NODE_VERSION    = '20'
        APP_NAME        = 'aura-task'
        EXPO_TOKEN      = credentials('expo-token')         // Jenkins Credentials'ta tanımlı olmalı
        SLACK_CHANNEL   = '#deployments'
    }

    // ─── Trigger: Her PR ve main push'ta çalış ───────────────
    triggers {
        githubPush()
    }

    options {
        timestamps()
        timeout(time: 30, unit: 'MINUTES')
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
    }

    // ─── AŞAMALAR ─────────────────────────────────────────────
    stages {

        // ── 1. Kaynak Kodu Al ──────────────────────────────────
        stage('Checkout') {
            steps {
                checkout scm
                echo "📦 Branch: ${env.BRANCH_NAME} | Commit: ${env.GIT_COMMIT?.take(8)}"
            }
        }

        // ── 2. Node.js Ortamını Hazırla ────────────────────────
        stage('Setup Node') {
            steps {
                script {
                    // nvm veya tool installer ile Node sürümünü belirle
                    def nodeHome = tool name: "NodeJS-${NODE_VERSION}", type: 'NodeJSInstallation'
                    env.PATH = "${nodeHome}/bin:${env.PATH}"
                }
                sh 'node --version && npm --version'
            }
        }

        // ── 3. Bağımlılıkları Yükle ───────────────────────────
        stage('Install Dependencies') {
            steps {
                // CI ortamında deterministik kurulum (package-lock.json'u değiştirmez)
                sh 'npm ci'
            }
            post {
                failure {
                    echo '❌ Bağımlılık kurulumu başarısız!'
                }
            }
        }

        // ── 4. Tip Kontrolü (TypeScript) ──────────────────────
        stage('Type Check') {
            steps {
                sh 'npx tsc --noEmit'
            }
            post {
                failure {
                    echo '❌ TypeScript tip hataları bulundu!'
                }
            }
        }

        // ── 5. Lint ────────────────────────────────────────────
        stage('Lint') {
            steps {
                script {
                    // ESLint varsa çalıştır, yoksa atla
                    def hasEslint = fileExists('.eslintrc.js') || fileExists('.eslintrc.json') || fileExists('.eslintrc.cjs')
                    if (hasEslint) {
                        sh 'npx eslint . --ext .ts,.tsx --max-warnings 0'
                    } else {
                        echo '⚠️  ESLint config bulunamadı, lint atlandı.'
                    }
                }
            }
        }

        // ── 6. Testler ─────────────────────────────────────────
        stage('Test') {
            steps {
                script {
                    def hasTests = fileExists('jest.config.js') || fileExists('jest.config.ts')
                    if (hasTests) {
                        sh 'npm test -- --coverage --watchAll=false --passWithNoTests'
                    } else {
                        echo '⚠️  Test konfigürasyonu bulunamadı, test aşaması atlandı.'
                    }
                }
            }
            post {
                always {
                    // Test sonuçlarını yayınla (varsa)
                    junit allowEmptyResults: true, testResults: 'coverage/junit.xml'
                }
            }
        }

        // ── 7. Expo Export (Web/Statik Build) ─────────────────
        stage('Expo Export') {
            when {
                anyOf {
                    branch 'main'
                    branch 'release/*'
                }
            }
            steps {
                sh '''
                    npx expo export \
                        --platform all \
                        --output-dir dist \
                        --clear
                '''
            }
            post {
                success {
                    // Build artifact'ını arşivle
                    archiveArtifacts artifacts: 'dist/**', fingerprint: true
                }
            }
        }

        // ── 8. EAS Build (Native Binary) ──────────────────────
        // Sadece main branch'te ve etiket push'larında çalışır
        stage('EAS Build') {
            when {
                anyOf {
                    branch 'main'
                    tag    pattern: 'v\\d+\\.\\d+\\.\\d+', comparator: 'REGEXP'
                }
            }
            steps {
                withCredentials([string(credentialsId: 'expo-token', variable: 'EXPO_TOKEN')]) {
                    sh '''
                        npx eas-cli build \
                            --platform android \
                            --profile preview \
                            --non-interactive \
                            --no-wait
                    '''
                }
            }
        }
    }

    // ─── POST AŞAMALAR ────────────────────────────────────────
    post {
        success {
            echo '✅ Pipeline başarıyla tamamlandı!'
            // Slack bildirimi (Slack plugin gerektirir)
            // slackSend(channel: env.SLACK_CHANNEL, color: 'good',
            //   message: "✅ ${env.APP_NAME} #${env.BUILD_NUMBER} başarılı — Branch: ${env.BRANCH_NAME}")
        }
        failure {
            echo '❌ Pipeline başarısız!'
            // slackSend(channel: env.SLACK_CHANNEL, color: 'danger',
            //   message: "❌ ${env.APP_NAME} #${env.BUILD_NUMBER} başarısız — ${env.BUILD_URL}")
        }
        always {
            // Çalışma dizinini temizle (agent disk kullanımı)
            cleanWs()
        }
    }
}
