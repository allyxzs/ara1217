.PHONY: build test demo grafico serve assets check clean

build:
	./bin/ara1217 --version

test:
	node --test tests/*.test.ts

demo:
	./bin/ara1217 demo

grafico:
	./bin/ara1217 grafico > assets/grafico.svg

serve:
	./bin/ara1217 serve

assets:
	python3 tools/make_assets.py

check: test
	./bin/ara1217 grafico > /tmp/ara1217-grafico-check.svg
	diff assets/grafico.svg /tmp/ara1217-grafico-check.svg
	./bin/ara1217 demo > /dev/null
	./bin/ara1217 analyze exemplo/rotas.json > /dev/null

clean:
	rm -rf node_modules dist __pycache__ tools/__pycache__
