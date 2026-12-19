// Type check satu file Go. Mengabaikan error "tidak dipakai" (variabel, import,
// ekspresi) karena fragmen di halaman memang sering tidak memakai hasilnya.
package main

import (
	"fmt"
	"go/ast"
	"go/importer"
	"go/parser"
	"go/token"
	"go/types"
	"os"
	"regexp"
)

var unused = regexp.MustCompile(`declared and not used|is not used|imported and not used|unused`)

func main() {
	fset := token.NewFileSet()
	f, err := parser.ParseFile(fset, os.Args[1], nil, parser.AllErrors)
	if err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
	failed := false
	conf := types.Config{
		Importer: importer.ForCompiler(fset, "source", nil),
		Error: func(err error) {
			if unused.MatchString(err.Error()) {
				return
			}
			failed = true
			fmt.Println(err)
		},
	}
	conf.Check("snippet", fset, []*ast.File{f}, nil)
	if failed {
		os.Exit(1)
	}
}
