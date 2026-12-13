
pipeline {
    agent {
        label 'health-app'
    }

    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 30, unit: 'MINUTES')
    }

    environment {
        DJANGO_SECRET_KEY = 'ci-only-validation-key-not-for-production'
        DJANGO_DEBUG = 'False'
        USE_SQLITE = 'True'
    }

    stages {
        stage('Environment Validation') {
            steps {
                sh '''
                    set -eu

                    echo "Checking build environment..."
                    git --version
                    python3 --version
                    node --version
                    npm --version

                    echo "Commit: $(git rev-parse --short HEAD)"
                    echo "Branch: $(git branch --show-current)"
                '''
            }
        }

        stage('Backend - Django') {
            steps {
                dir('apps/api') {
                    sh '''
                        set -eu

                        echo "Creating Python virtual environment..."
                        python3 -m venv .venv

                        . .venv/bin/activate

                        echo "Installing backend dependencies..."
                        pip install -r requirements.txt

                        echo "Running Django system checks..."
                        python manage.py check
                    '''
                }
            }
        }

        stage('Frontend - Next.js') {
            steps {
                dir('apps/web') {
                    sh '''
                        set -eu

                        echo "Installing frontend dependencies..."
                        npm ci

                        echo "Running frontend lint..."
                        npm run lint

                        echo "Building frontend..."
                        npm run build
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'CI pipeline completed successfully.'
        }

        failure {
            echo 'CI pipeline failed. Review the stage logs.'
        }

        always {
            echo "Build result: ${currentBuild.currentResult}"
        }
    }
}
