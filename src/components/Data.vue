<template>
  <el-dialog v-model="exportApiVisible" title="导入Json" width="800" append-to-body='append_to_body' :show-close='show_close'>
  	<span>导入格式为{"key1": "value1", "key2": "value2"}</span>
      <v-ace-editor v-model:value='exportJson' lang='json' theme='chrome' style="height: 400px" :options='editOption'/>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="exportApiVisible = false">取消</el-button>
          <el-button @click="exportJsonFuncTwo" v-if='isApi===true'>确定</el-button>
		  <el-button @click="exportJsonFunc" v-if='isApi===false'>确定</el-button>
        </div>
      </template>
  </el-dialog>
  <el-dialog v-model="explainVisible" title="编辑参数说明" width="500" append-to-body='append_to_body' :show-close='show_close'>
      <el-input
          v-model="edit_row.explain"
          autosize
          type="textarea"
		  class='text'
		  style='width: 380px'
          placeholder="请输入参数说明"
        />
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="saveExplainValue">确定</el-button>
        </div>
      </template>
  </el-dialog>
  <div>
     <vxe-table
		  ref="tableRef"
		  header-align="center"
		  height="800"
		  :row-config="{height: 45, drag:true, keyField: 'id'}"
		  :edit-config="{trigger: 'click', mode: 'cell', showIcon: false, autoClear: false}"
		  :scroll-y="{enabled: true, gt: 0, mode: 'wheel', oSize: 30, threshold: 0}"
		  :checkbox-config="{checkField: 'is_required'}"
          show-overflow
		  :tree-config="treeConfig"
          :data="tableData">
          <vxe-column field="name" title="参数名称" width="400" tree-node align="left" :edit-render="{autofocus: true, placeholder: '参数名称'}">
            <template #edit="{ row, rowIndex }">
               <FuncAndParams :bind_case_data='bind_case_data' :value='row.name' :row='row' :step_index='step_index' :steps='steps' :index='rowIndex' :bind_env_params='bind_env_params' :case_table_data='case_params_data' :func_list='func_list' @update:value="handleUpdateName(row, $event)"></FuncAndParams>
            </template>
          </vxe-column>
          <vxe-column field="is_required" title="必填" width="80" type='checkbox'>
          </vxe-column>
          <vxe-column field="type" title="参数类型" width="150" :edit-render="{autofocus: true, placeholder: '参数类型'}">
            <template #edit="{ row }">
              <el-select v-model="row.type" @change='typeChange(row)' size='large'class="select" popper-class='select-dropdown-rounded'>
                <el-option v-for="value in type_list" :label="value" :value="value" ></el-option>
              </el-select>
            </template>
          </vxe-column>
          <vxe-column field="value" title="参数值" width="400" :edit-render="{autofocus: true, placeholder: '参数值'}">
            <template #default="{ row }">
                <span>
                  <!-- 如果是文件对象，显示文件名，否则直接显示 value -->
                  {{ typeof row.value === 'object' ? row.value?.name : row.value }}
                </span>
            </template>
			<template #edit="{ row, rowIndex }">
				 <el-upload
				    class="upload-demo"
				    :auto-upload="false"
				    :show-file-list="false"
				    :on-change="(file) => handleChange(file, row, rowIndex)"
					v-if="row.type === 'file'"
				  >
				    <el-button style="width: 380px;">请选择文件</el-button>
				  </el-upload>
               <FuncAndParams  :bind_case_data='bind_case_data' v-if='row.type !="file"' :value='row.value' :row='row'  :step_index='step_index' :steps='steps' :index='rowIndex' :bind_env_params='bind_env_params' :case_table_data='case_params_data' :func_list='func_list' @update:value="handleUpdateValue(row, $event)"></FuncAndParams>
            </template>
          </vxe-column>
		  <vxe-column field="explain" title="参数说明" min-width="285" :edit-render="{autofocus: true, placeholder: '参数名称'}">
		    <template #edit="{ row }">
		       <el-input style="width: 100%; box-sizing: border-box;" v-model="row.explain" placeholder="参数说明" class='input' size='large'>
					 <template #suffix>
						<el-icon @click="setExplainValue(row)" ><EditPen /></el-icon>
					 </template>
		       </el-input>
		    </template>
		  </vxe-column>
		  <vxe-column title="操作" width="120" header-align="left">
			  <template #header>
				  <el-tooltip content="新增">
				  	<el-button :icon="Plus" size="small" @click="pushJsonParams"></el-button>
				  </el-tooltip>
				  <el-tooltip content="导入">
				  	 <el-button :icon="UploadFilled" size="small"  @click="exportApiVisible = true; this.exportJson =''"></el-button>
				  </el-tooltip>
			  </template>
			  <template #default="{ row, rowIndex }">
				<el-tooltip content="新增">
					<el-button :icon="Plus" size="small" @click="addJsonParams(row)"></el-button>
				</el-tooltip>
				<el-tooltip content="删除">
					<el-button :icon="Delete" @click="delJsonParams(row)" size="small"></el-button>
				</el-tooltip>
			  </template>
		  </vxe-column>
        </vxe-table>
  </div>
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
import {mapState, mapActions, mapGetters} from 'vuex'
import FuncAndParams from './FuncAndParams.vue'
import { View, Delete, Plus, EditPen, CopyDocument, Top, Bottom, Connection, Menu, UploadFilled, Setting, Loading} from '@element-plus/icons-vue'
ace.config.set('basePath', 'https://cdn.jsdelivr.net./npm/ace-builds@' + require('ace-builds').version + '/src-noconflict/');
export default {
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
  components: {
  	FuncAndParams,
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
  	},
	'bind_case_data':{
		type: Array
	},
	'func_list':{
		type: Array,
	},
	'bind_env_params':{
		type: Array
	},
	'case_params_data':{
		type: Array,
		default: [],
	},
	'steps':{
		type: Array,
	},
	'step_index':{
		type: Number
	}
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
  		Loading,
		Menu
  	}
  },
  data () {
    return {
      test: '1',
	  StepType:{
	  	PlatformSystemFunction: -1,   
	  	UserCustomizeFunction: 1,     
	  	Request: 5,                  
	  	Selenium: 2,                  
	  	ComStep:3,                 
	  	UserCustomizeScript: 4
	  },
	  controls: false,
	  getDynamicData: 'args',
	  showOverflow: true,
	  loadApiVisible: false,
	  exampleVisible: false,
	  explainVisible: false,
	  funcVisible: false,
	  exportVisible: false,
	  exportApiVisible: false,
	  show_close: false,
	  //编辑参数说明和参数示例的临时变量
	  edit_row: {},
	  // func_list: [],
	  func_values: [],
	  //设置动态函数时的临时变量
	  exportApiVisible: false,
	  show_close: false,
	  boolean_list: [true, false],
	  type_list: ['string', 'file', 'null'],
	  treeConfig: {
		transform: true,
		accordion: true,
		rowField: 'id',
		parentField: 'parentId',
		iconOpen: 'vxe-icon-square-minus',
		iconClose: 'vxe-icon-square-plus',
	  },
	  editProps:{
	   	emitPath: true,
	   	value: 'id',
	   	label: 'name',
	  },
	  json_params:{
	  	id: 0,
	  	is_required: true, //是否必填
	  	name: '' ,//参数名称
	  	explain: '', //参数说明
	  	type: 'string',//参数类型
	  	value: '',//参数值
		parentId: null,
	  },
    }
  },
  methods: {
	async handleChange(file, row, rowIndex) {
	   const f = file.raw;
	   const buffer = await f.arrayBuffer();
	   const base64 = btoa(
	       new Uint8Array(buffer)
	         .reduce((data, byte) => data + String.fromCharCode(byte), '')
	     );
	   this.tableData[rowIndex].value = {name: file.name, raw: base64, type: file.raw.type, toString() { return this.name}}
	},
	handleUpdateValue(row, newValue) {
	      row.value = newValue; // 更新父组件的数据
	},
	handleUpdateName(row, newValue) {
	      row.name = newValue; // 更新父组件的数据
	},
	deleteExtraData(){
		for (const key in this.caseForm.steps) {
			for (const index in this.caseForm.steps[key].api_json){
				delete this.caseForm.steps[key].api_json[index].children
				delete this.caseForm.steps[key].api_json[index]._X_ROW_CHILD
				delete this.caseForm.steps[key].api_json[index]._X_ROW_KEY
			}
		}
	},
	typeChange(row){
		if (row.type === "object" || row.type === "array"){
			row.value = ''
		}
	},
	loadApi(){
		this.loadApiVisible = false
		this.tableData.splice(0, this.tableData.length)
		for (const key in this.apiJson) {
			this.tableData.push({...this.apiJson[key]})
		}
	},
	pushJsonParams(){
		this.json_params.id = uuidv4()
		this.json_params.parentId = null
		this.tableData.push({...this.json_params})
	},
	findAllChildrenIndexes(data, parentId, indexes = []) {
	  data.forEach((item, index) => {
	    if (item.parentId === parentId) {
	      indexes.push(index);
	      this.findAllChildrenIndexes(data, item.id, indexes);
	    }
	  });
	  return indexes;
	},
	delJsonParams(row){
		const chirlrenIndexs = this.findAllChildrenIndexes(this.tableData, row.id)
		// chirlrenIndexs.push(parentIndex)
		// chirlrenIndexs.sort((a, b) => a - b);
		for (let index = chirlrenIndexs.length - 1; index >= 0; index--) {
			this.tableData.splice(chirlrenIndexs[index], 1)
		}
		const parentIndex = this.findIndexById(this.tableData, row.id)
		this.tableData.splice(parentIndex, 1)
	},
	addJsonParams(row){
		this.json_params.id = uuidv4()
		this.json_params.parentId = row.parentId
		const index = this.findIndexById(this.tableData, row.id)
		this.tableData.splice(index + 1, 0, {...this.json_params})
	},
	findIndexById(items, id) {
	  return items.findIndex(item => item.id === id);
	},
	async addSubJsonParams(row){
		if (row.type !=='array'){
			row.type = 'object'
		}
		const $table = this.$refs.tableRef
		this.json_params.id  = uuidv4()
		this.json_params.parentId = row.id
		const index = this.findIndexById(this.tableData, row.id)
		await this.tableData.splice(index + 1, 0, {...this.json_params})
		if ($table) {
			await $table.setTreeExpand(row, true)
		}
		
	},
	_exportJsonFuncDoc(parentId, dataObj) {
	  for (const key in dataObj) {
	      const value = dataObj[key];
	      const dataType = typeof value;
		  const data = {...this.json_params}
		  data.id = uuidv4()
		  data.parentId = parentId
		  data.name = key
		  data.type = dataType
	      if (dataType === 'object' && value !== null) {
	        data.type = Array.isArray(value) ? 'array' : 'object';
			if (Array.isArray(dataObj) && data.type==='object'){
				this._exportJsonFuncDoc(parentId, value); // 递归处理子对象
			}else{
				this.tableData.push(data)
				this._exportJsonFuncDoc(data.id, value); // 递归处理子对象
			}
	      } else{
			  if (value === null){
			  	 data.type = 'null'
			  }
	          data.value = value;
			  this.tableData.push(data)
	      }
		  if(Array.isArray(dataObj)){
			  break
		  }
	      
	  }
	},
	_exportJsonFunc(parentId, dataObj) {
	  for (const key in dataObj) {
	      const value = dataObj[key];
	      const dataType = typeof value;
		  const data = {...this.json_params}
		  data.id = uuidv4()
		  data.parentId = parentId
		  data.name = key
		  data.type = dataType
	      if (dataType === 'object' && value !== null) {
	        data.type = Array.isArray(value) ? 'array' : 'object';
			this.tableData.push(data)
	        this._exportJsonFunc(data.id, value); // 递归处理子对象
	      } else{
			  if (value === null){
				  data.type = 'null'
			  }
	          data.value = value;
			  this.tableData.push(data)
	      }
	      
	  }
	},
	exportJsonFunc(){
		try{
			const jsonData = JSON.parse(this.exportJson)
			this.tableData.splice(0, this.tableData.length)
			this._exportJsonFunc(null, jsonData)
			this.exportApiVisible = false
		}catch (e){
			ElMessage({
			  type: 'error',
			  message: 'JSON格式错误',
			})
		}
	},
	_exportJsonFuncTwo(parentId, dataObj) {
		console.log('hah1')
	  for (const key in dataObj) {
	      const value = dataObj[key];
	      const dataType = typeof value;
		  const data = {...this.json_params}
		  data.id = uuidv4()
		  data.parentId = parentId
		  data.name = key
		  data.type = dataType
	      if (dataType === 'object' && value !== null) {
	        data.type = Array.isArray(value) ? 'array' : 'object';
			this.tableData.push(data)
			if(data.type === 'array'){
				this._exportJsonFuncTwo(data.id, value.slice(0, 1))
			}else{
				this._exportJsonFuncTwo(data.id, value); // 递归处理子对象
			}
	      } else{
			  if (value === null){
				  data.type = 'null'
			  }
	          data.value = value;
			  this.tableData.push(data)
	      }
	  }
	},
	exportJsonFuncTwo(){
		try{
			const jsonData = JSON.parse(this.exportJson)
			this.tableData.splice(0, this.tableData.length)
			this._exportJsonFuncTwo(null, jsonData)
			this.exportApiVisible = false
		}catch (e){
			ElMessage({
			  type: 'error',
			  message: 'JSON格式错误',
			})
		}
	},
	exportJsonFuncDoc(){
		try{
			const jsonData = JSON.parse(this.exportJson)
			this.tableData.splice(0, this.tableData.length)
			this._exportJsonFuncDoc(null, jsonData)
			this.exportApiVisible = false
		}catch (e){
			ElMessage({
			  type: 'error',
			  message: 'JSON格式错误',
			})
		}
	},
	setExplainValue(row){
		this.explainVisible = true
		this.edit_row = row
	},
	saveExplainValue(){
		this.explainVisible = false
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
	expandAllEvent () {
	      const $table = this.$refs.tableRef
	      if ($table) {
	        $table.setAllTreeExpand(true)
	      }
	},
	async getPlantElement(){
		const response = await this.$api.getAllPlantElement({project: this.projectInfo.id})
		if (response.status === 200){
			this.loc_list = response.data.results
		}
	},
  },
  created() {
  	// this.getPlantElement()
  }
}
</script>
<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>
