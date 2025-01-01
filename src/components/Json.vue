<template>
	<el-dialog v-model="exportApiVisible" title="导入Json" width="800" append-to-body='append_to_body'>
		<span>导入格式为{"key1": "value1", "key2": "value2"}</span>
	    <v-ace-editor v-model:value='exportJson' lang='json' theme='chrome' style="height: 400px" :options='editOption'/>
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button @click="exportApiVisible = false">取消</el-button>
	        <el-button @click="exportJsonFunc">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-dialog v-model="loadApiVisible" title="从接口加载Json" width="500" append-to-body='append_to_body'>
	    <span>从接口导入Json会覆盖已经设置好的参数值，确认执行该操作？</span>
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button @click="loadApiVisible = false">取消</el-button>
	        <el-button @click="loadApi()">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-dialog v-model="funcVisible" title="函数Debug" width="1000" append-to-body='append_to_body' :show-close='show_close' style="height: 800px;">
		<el-tabs class="demo-tabs" v-model='args_active_tab' v-if='Object.keys(this.edit_row).length !=0'>
			<el-tab-pane name='Args' v-if='this.edit_row.value[0] === StepType.PlatformSystemFunction'>
				<template #label>
					<span class="custom-tabs-label">
					  <el-tooltip effect="light">
						  <template #content>
							  <el-row v-for='params_txt in this.edit_row.function_desc'>
							  	 <el-text type='primary'>{{ params_txt }}</el-text>
							  </el-row>
						  </template>
						  <span>{{ this.edit_row.value[this.edit_row.value.length - 1] }}</span>
						  <el-icon style="top: 2.3px; left: 2px"><Warning /></el-icon>
					  </el-tooltip>
					</span>
				</template>
				<Args :keyData='this.edit_row.params' :step_type='this.edit_row.value[0]' :function_name='this.edit_row.value[this.edit_row.value.length - 1]'></Args>
			</el-tab-pane>
		</el-tabs>
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button type="primary" @click="saveFuncValue">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-dialog v-model="explainVisible" title="编辑参数说明" width="500" append-to-body='append_to_body' :show-close='show_close'>
	    <el-input
	        v-model="edit_row.explain"
	        autosize
	        type="textarea"
	        placeholder="请输入参数说明"
	      />
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button type="primary" @click="saveExplainValue">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-dialog v-model="exampleVisible" title="编辑参数示例" width="500" append-to-body='append_to_body' :show-close='show_close'>
	    <el-input
	        v-model="edit_row.example"
	        autosize
	        type="textarea"
	        placeholder="请输入参数示例"
	      />
	    <template #footer>
	      <div class="dialog-footer">
	        <el-button type="primary" @click="saveExampleValue">确定</el-button>
	      </div>
	    </template>
	</el-dialog>
	<el-table :data="tableData" row-key="id" :default-expand-all='default_expand_all'>
		<el-table-column label="参数名" prop="name" align="center" width="370px">
			<template #default="scope">
				<el-input :style="computedStyle(scope.row)" v-model="scope.row.name" placeholder="请输入参数名称"></el-input>
			</template>
		</el-table-column>
		<el-table-column width="60" align="center" label="必填" prop='is_required'>
			<template #default="scope">
				<el-checkbox :v-model="scope.row.is_required" :checked='scope.row.is_required'/>
			</template>
		</el-table-column>
		<el-table-column label="参数类型" prop="type" align="center" width="130px">
			<template #default="scope">
				<el-select v-model="scope.row.type" style="width: 100%;" @change='typeChange(scope.row)'>
					<template  v-for="value in type_list">
						<el-option :label="value" :value="value" ></el-option>
					</template>
				</el-select>
			</template>
		</el-table-column>
		<el-table-column label="参数值" prop="value" align="center" width="300px">
			<template #default="scope">
				<el-input v-if="scope.row.type ==='Str'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" placeholder="请输入参数值"></el-input>
				<el-input-number v-if="scope.row.type ==='Int'" v-model="scope.row.value" :step="1"   style="width: 100%;"/>
				<el-input-number v-if="scope.row.type ==='Float'" v-model="scope.row.value" :precision="5" :step="1"   style="width: 100%;"/>
				<el-checkbox v-if="scope.row.type ==='Bool'" v-model="scope.row.value" label="勾选代表True" size="large"/>
				<el-cascader @change="actionChange(scope.row)" v-if="scope.row.type ==='Dynamic'" collapse-tags v-model='scope.row.value' :options="funcs" :props="editProps" style="width: 230px; border-radius: 0 !important;" filterable/>
				<el-button @click="setFuncValue(scope.row)" class='no-focus-border' :icon="EditPen" v-if="scope.row.type ==='Dynamic'" style="background-color: #f5f7fa; color:#909399;"/>
			</template>
		</el-table-column>
		<el-table-column label="参数说明" prop="explain" align="center" min-width="200px" :show-overflow-tooltip='show_overflow_tooltip'>
			<template #default="scope">
				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.explain" placeholder="请输入参数说明">
					 <template #append>
					    <el-button :icon="EditPen" @click="setExplainValue(scope.row)" />
					 </template>
				</el-input>
			</template>
		</el-table-column>
		<el-table-column label="参数示例" prop="example" align="center" min-width="200px" :show-overflow-tooltip='show_overflow_tooltip'>
			<template #default="scope">
				<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.example" placeholder="请输入参数示例">
					<template #append>
					       <el-button :icon="EditPen" @click="setExampleValue(scope.row)"/>
					</template>
				</el-input>
			</template>
		</el-table-column>
		<el-table-column align="left" width="120px">
			<template #header>
				 <el-tooltip content="新增">
					 <el-button :icon="Plus" size="small" @click="pushJsonParams"></el-button>
				 </el-tooltip>
				 <el-tooltip content="导入">
				 	 <el-button v-if='isApi === true' :icon="UploadFilled" size="small"  @click="exportApiVisible = true; this.exportJson =''"></el-button>
				 </el-tooltip>
				 <el-tooltip content="从接口加载">
				 	 <el-button v-if='isApi === false' :icon="Loading" size="small"  @click="loadApiVisible = true"></el-button>
				 </el-tooltip>
			</template>
			<template #default="scope">
			  <el-tooltip content="新增">
				  <el-button v-if="scope.row.type !='Dict' && scope.row.type != 'List'" :icon="Plus" size="small" @click="addJsonParams(scope.$index, scope.row)"></el-button>
			  </el-tooltip>
			  <el-tooltip content="新增子字段">
				  <el-button v-if="scope.row.type === 'Dict' || scope.row.type === 'List'" :icon="Connection" size="small" @click="addSubJsonParams(scope.$index, scope.row)"></el-button>
			  </el-tooltip>
			  <el-tooltip content="删除">
				  <el-button :icon="Delete" @click="delJsonParams(scope.$index, scope.row)" size="small"></el-button>
			  </el-tooltip>
			</template>
		</el-table-column>
	</el-table>
</template>

<script>
import {VAceEditor} from 'vue3-ace-editor';
import 'ace-builds/src-noconflict/snippets/json';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/snippets/python';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';
import ace from 'ace-builds';
import { ElMessage, ElMessageBox } from 'element-plus'
import {v4 as uuidv4} from 'uuid'
import { View, Delete, Plus, EditPen, CopyDocument, Top, Bottom, Connection, UploadFilled, Setting, Loading} from '@element-plus/icons-vue'
import {mapState, mapActions, mapGetters} from 'vuex'
import Args from './Args.vue'
import JsonExport from './JsonExport.vue'
import { List } from 'echarts'
import api from '@/api'
ace.config.set('basePath', 'https://cdn.jsdelivr.net./npm/ace-builds@' + require('ace-builds').version + '/src-noconflict/');


export default{
	computed:{
		...mapState(['projectInfo']),
		editOption(){
			return {
				enablesBasicAutocompletion: true,
				enableSnippets: true,
				enableLiveAutocompletion: true,
				tabSize: 4,
				fontSize: 18,
				useworker: true,
				ShowPrintMargin: false,
				enableMultiselect: true,
				showFoldwidgets: true,
				fadeFoldwidgets: true,
				wrap:true,
			}
		},
	},
	setup() {
		return {
			Delete,
			Plus,
			View,
			EditPen,
			Connection,
			Top,
			Bottom,
			CopyDocument,
			UploadFilled,
			Setting,
			Loading
		}
	},
	components: {
		Args,
		VAceEditor,
	},
	props: {
		'tableData': {
			type: Array
		},
		'isApi':{
			default: true
		},
		'apiJson':{
			type: Array,
		}
	},
	data() {
		return {
			StepType:{
				PlatformSystemFunction: -1,   
				UserCustomizeFunction: 1,     
				Request: 5,                  
				Selenium: 2,                  
				ComStep:3,                 
				UserCustomizeScript: 4
			},
			exportJson: '',
			apiLoadValue: 1,
			args_active_tab: 'Args',
			exportApiVisible: false,
			show_close: false,
			append_to_body: true,
			loadApiVisible: false,
			exampleVisible: false,
			explainVisible: false,
			funcVisible: false,
			edit_row: {},
			show_overflow_tooltip: true,
			editProps:{
				emitPath: true,
				value: 'id',
				label: 'name',
			},
			loc_list: [],
			json_params:{
				id: 0,
				is_required: true, //是否必填
				name: '' ,//参数名称
				explain: '', //参数说明
				example: '',//参数示例
				type: 'Dynamic',//参数类型
				value: [] ,//参数值
				level: 0,
				//type=Dynamic 时,函数的入参
				params: [],
				//函数描述文档
				function_desc: []
			},
			type_list: ['Str', 'Int', 'Float', "Bool", 'Dict', 'List', 'Dynamic'],
			method: [],
			default_expand_all: true,
			funcs: []
			
		}
	},
	methods: {
		computedStyle(row){
			const width = 300 - row.level * 20
			return {
				"box-sizing": "border-box",
				"float": "right",
				"width": width.toString() + 'px'
			}
		},
		exportJsonFunc(){
			// try{
				const jsonData = JSON.parse(this.exportJson)
				this.tableData.splice(0, this.tableData.length)
				this._exportJsonFunc(this.tableData, jsonData, 0)
				this.exportApiVisible = false
			// }catch (e){
			// 	ElMessage({
			// 	  type: 'error',
			// 	  message: 'JSON格式错误',
			// 	})
			// }
		},
		async json_to_list(){
			const response = await this.$api.json_to_list({json_data: this.exportJson, json_params: this.json_params})
			if (response.status === 200){
				this.tableData = response.data.results
			}
		},
		_exportJsonFunc(tableData, dataObj, level) {		
		  for (const key in dataObj) {
		    if (dataObj.hasOwnProperty(key)){
		      const value = dataObj[key];
		      const dataType = typeof value;
		
		      // 创建新对象，并设置基本属性
		      const data = {
					id: uuidv4(),
					is_required: true,
					name: key,
					explain: '',
					example: '',
					type: 'Dynamic',
					value: '',
					level: level,
					params: [],
					function_desc: []
		      };
		
		      // 根据值的类型设置相应的属性和值
		      if (dataType === 'object' && value !== null) {
		        data.children = [];
		        data.type = Array.isArray(value) ? 'List' : 'Dict';
		        this._exportJsonFunc(data.children, value, level + 1); // 递归处理子对象
		      } else {
		        // 处理简单值
		        switch (dataType) {
		          case 'string':
		            data.type = 'Str';
		            break;
		          case 'number':
		            data.type = Number.isInteger(value) ? 'Int' : 'Float';
		            break;
		          case 'boolean':
		            data.type = 'Bool';
		            break;
		          case 'object':
		            // 这里不会执行，因为我们已经检查了 value !== null
		            break;
		          default:
		            data.type = 'null';
		            // 对于 null 值，我们可以选择不设置 data.value，或者将其设置为 null
		            // data.value = null;
		            break;
		        }
		        // 对于非对象/数组值，直接设置 value
		        if (data.type !== 'null') {
		          data.value = value;
		        }
		      }
		
		      // 将处理好的数据添加到 tableData 中
		      tableData.push(data);
		    }
		  }
		},
		loadApi(){
			this.loadApiVisible = false
			this.copyJsonParams(this.tableData, this.apiJson)
		},
		//更新参数名和参数值
		copyJsonParams(tableData, apiJson){
			for (let index = 0; index < apiJson.length; index++) {
				tableData[index] = JSON.parse(JSON.stringify(apiJson[index]))
			}
		},
		async getSystemFunctionDoc(step_key){
			const response = await this.$api.getSystemFunctionDoc({step_key: step_key})
			if (response.status === 200){
				this.edit_row.function_desc = response.data.result.doc
				this.edit_row.params = response.data.result.params
			}
		},
		actionChange(row){
			const step_type = row.value[0]
			const function_name = row.value[row.value.length - 1]
			this.edit_row = row
			if (step_type === this.StepType.PlatformSystemFunction){
				this.getSystemFunctionDoc(function_name)
			}
			this.funcVisible = true
		},
		async getfuncs(){
			const response = await this.$api.getFuncs({project: this.projectInfo.id})
			if (response.status === 200){
				this.funcs = response.data.results
			}
		},
		typeChange(row){
			if (row.type === "Dict" || row.type === "List" || row.type!="Dynamic"){
				row.value = ''
			}
		},
		setExplainValue(row){
			this.explainVisible = true
			this.edit_row = row
		},
		setFuncValue(row){
			this.funcVisible = true
			this.edit_row = row
		},
		saveExplainValue(){
			this.explainVisible = false
			this.edit_row = {}
		},
		saveFuncValue(){
			this.funcVisible = false
			this.edit_row = {}
		},
		setExampleValue(row){
			this.exampleVisible = true
			this.edit_row = row
		},
		saveExampleValue(){
			this.exampleVisible = false
			this.edit_row = {}
		},
		_addJsonParams(data, index, row, add_row) {
			for (let index = 0; index < data.length; index++) {
				const item = data[index]
				if(item.id === row.id){
					//非顶层数据
					if(data.children){
						data.children.splice(index + 1, 0, add_row)
					}else{
						data.splice(index + 1, 0, add_row)
					}
				}else{
					if(item.children && item.children.length > 0) {
						this._addJsonParams(item.children, index, row, add_row)
					}
				}
		    }
		},
		_delJsonParams(data, index, row) {
			for (let index = 0; index < data.length; index++) {
				const item = data[index]
				if(item.id === row.id){
					//非顶层数据
					if(data.children){
						data.children.splice(index, 1)
						return;
					}else{
						data.splice(index, 1)
						return;
					}
				}else{
					if(item.children && item.children.length > 0) {
						this._delJsonParams(item.children, index, row)
					}
				}
		    }
		},
		pushJsonParams(){
			this.json_params.id = uuidv4()
			this.json_params.level = 0
			this.tableData.push(JSON.parse(JSON.stringify(this.json_params)))
		},
		delJsonParams(index, row){
			this._delJsonParams(this.tableData, index, JSON.parse(JSON.stringify(row)))
		},
		addJsonParams(index, row){
			this.json_params.id = uuidv4()
			this.json_params.level = row.level
			this._addJsonParams(this.tableData, index, JSON.parse(JSON.stringify(row)), JSON.parse(JSON.stringify(this.json_params)))
		},
		addSubJsonParams(index, row){
			this.json_params.id  = uuidv4()
			this.json_params.level = row.level + 1
			if (row.hasOwnProperty("children")){
				row.children.push(JSON.parse(JSON.stringify(this.json_params)))
			}else{
				row.children = []
				row.children.splice(index, 0, JSON.parse(JSON.stringify(this.json_params)))
			}	
		},
		async singleRunFunction(){
			const response = await this.$api.singleRunFunction({function_name: this.function_name, params: this.keyData})
			if (response.status === 200){
				if (response.data.result){
					this.func_run_result = response.data.result
				}
				else{
					this.func_run_result = response.data.results
				}
			}
		},
		pushData(){
			const data = JSON.parse(JSON.stringify(this.json_row_data))
			if (this.keyData.length === 0 && this.step_type === this.StepType.Selenium){
				data.type = 'Obj'
			}
			this.keyData.push(data)
		},
		async getPlantElement(){
			const response = await this.$api.getAllPlantElement({project: this.projectInfo.id})
			if (response.status === 200){
				this.loc_list = response.data.results
			}
		},
	},
	created() {
		this.getPlantElement()
		this.getfuncs()
	}
}

</script>

<style scoped>
	.no-focus-border {
	  border-radius: 0 !important;
	  border-color: #dcdfe6;
	  border-left: none;
	  background-color: transparent;
	  color: inherit;
	  display: inline-block;
	  outline:1
	  
	}
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>